import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform, Linking, Alert } from 'react-native';
import { API } from '@/constants/api';

// How notifications appear when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
});

// Register action categories once
async function registerCategories() {
  await Notifications.setNotificationCategoryAsync('delay_alert', [
    { identifier: 'sms_dispatcher',  buttonTitle: '📱 SMS Dispatcher',  options: { opensAppToForeground: false } },
    { identifier: 'call_dispatcher', buttonTitle: '📞 Call Dispatcher', options: { opensAppToForeground: true  } },
    { identifier: 'acknowledge',     buttonTitle: '✅ Acknowledge',      options: { opensAppToForeground: false } },
  ]);
  await Notifications.setNotificationCategoryAsync('emergency', [
    { identifier: 'call_dispatcher', buttonTitle: '📞 Call Dispatcher', options: { opensAppToForeground: true  } },
    { identifier: 'sms_client',      buttonTitle: '📱 SMS Client Update', options: { opensAppToForeground: false } },
    { identifier: 'acknowledge',     buttonTitle: '✅ Acknowledge',      options: { opensAppToForeground: false } },
  ]);
  await Notifications.setNotificationCategoryAsync('escalation', [
    { identifier: 'sms_dispatcher',  buttonTitle: '📱 SMS Dispatcher',  options: { opensAppToForeground: false } },
    { identifier: 'email_dispatcher',buttonTitle: '📧 Send Email',      options: { opensAppToForeground: true  } },
    { identifier: 'acknowledge',     buttonTitle: '✅ Acknowledge',      options: { opensAppToForeground: false } },
  ]);
}

async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('Push notifications only work on physical devices');
    return null;
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    Alert.alert('Notifications', 'Enable notifications in Settings to receive freight alerts.');
    return null;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  try {
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    // Store token on our backend
    await fetch(API.REGISTER_TOKEN, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        token,
        platform: Platform.OS,
        device_name: Device.deviceName || Device.modelName,
      }),
    }).catch(() => {}); // Non-blocking — app still works without it
    return token;
  } catch (e) {
    console.warn('Could not get push token:', e);
    return null;
  }
}

async function handleActionResponse(
  response: Notifications.NotificationResponse
) {
  const { actionIdentifier, notification } = response;
  const data = notification.request.content.data as Record<string, any>;
  const dispatcherPhone = data?.dispatcher_phone as string | undefined;
  const dispatcherEmail = data?.dispatcher_email as string | undefined;
  const loadRef         = data?.reference_number  as string | undefined;
  const notifId         = data?.notification_id   as string | undefined;

  switch (actionIdentifier) {
    case 'sms_dispatcher':
      if (dispatcherPhone) {
        const body = encodeURIComponent(
          `Hi, this is a follow-up regarding load ${loadRef || ''}. Please provide a status update. Thank you.`
        );
        Linking.openURL(`sms:${dispatcherPhone}?body=${body}`);
      }
      break;

    case 'call_dispatcher':
      if (dispatcherPhone) Linking.openURL(`tel:${dispatcherPhone}`);
      break;

    case 'sms_client':
      Linking.openURL(`sms:?body=${encodeURIComponent(`Your shipment ${loadRef || ''} update: we are monitoring the situation and will keep you informed.`)}`);
      break;

    case 'email_dispatcher':
      if (dispatcherEmail) {
        const subject = encodeURIComponent(`Follow-up: Load ${loadRef || ''}`);
        const bodyEmail = encodeURIComponent(
          `Hi,\n\nWe have not received a status update for load ${loadRef || ''}. Could you please provide an update at your earliest convenience?\n\nThank you.`
        );
        Linking.openURL(`mailto:${dispatcherEmail}?subject=${subject}&body=${bodyEmail}`);
      }
      break;

    case 'acknowledge':
    case Notifications.DEFAULT_ACTION_IDENTIFIER:
      // Mark as read on Supabase
      if (notifId) {
        fetch(`${API.ACK_NOTIFICATION}?id=eq.${notifId}`, {
          method:  'PATCH',
          headers: {
            'Content-Type':  'application/json',
            'apikey':        'YOUR_SUPABASE_ANON_KEY',
            'Authorization': 'Bearer YOUR_SUPABASE_ANON_KEY',
            'Prefer':        'return=minimal',
          },
          body: JSON.stringify({ is_read: true }),
        }).catch(() => {});
      }
      break;
  }
}

export function useNotifications() {
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    registerCategories();
    registerForPushNotifications();

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('randi-alerts', {
        name:        'R.A.N.D.I Freight Alerts',
        importance:  Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor:  '#2563eb',
      });
    }

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      handleActionResponse
    );

    return () => {
      if (responseListener.current)
        Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);
}
