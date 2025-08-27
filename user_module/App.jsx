/* eslint-disable react-hooks/exhaustive-deps */
import { StyleSheet, View, Alert,
 } from 'react-native';
import React, { useEffect, useState } from 'react';
import RootNavigator from './src/navigation/RootNavigator';
import { io } from 'socket.io-client';
import EventModal from './src/utils/customModals/EventModal'; // Adjust the path as needed
import { navigate } from './src/navigation/NavigationService';

const App = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [eventData, setEventData] = useState(null);

  const socket = io('http://10.0.2.2:8000', { transports: ['websocket'], autoConnect: false, });

  useEffect(() => {
    // ✅ Connect first
    socket.connect();

    // ✅ Log connection status
    socket.on('connect', () => {
      console.log('✅ Socket connected with ID:', socket.id);

      // ✅ Now safe to listen for events
      socket.on('newEvent', (event) => {
        console.log('🔥 New event received:', event);
        setEventData(event);
        setModalVisible(true);

        // Optional alert to confirm
        ///Alert.alert('New Event', event?.name || 'Unnamed');
      });
      socket.on("incomingCall", ({ from, channel }) => {
  console.log('📞 Incoming call:', from);

  // You can show an alert or auto navigate
  navigate('VideoCallScreen', {
    userId: from,
    channel,
    isCaller: false,
  });
});
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
    });

    return () => {
      socket.off('newEvent');
      socket.disconnect();
    };
  }, []);

  return (
    <View style={{ flex: 1 }}>
    <RootNavigator />

    {/* Custom Modal to Show Event Details */}
    <EventModal
      visible={modalVisible}
      onClose={() => setModalVisible(false)}
      event={eventData}
      primaryButtonText="OK"
      onPrimaryButtonPress={() => setModalVisible(false)}
      secondaryButtonText="View Event"
      onSecondaryButtonPress={() => {
        setModalVisible(false);
        navigate('Event');
        // Navigate to event details screen if needed
      }}
    />
  </View>
  );
};

export default App;

const styles = StyleSheet.create({});
