/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Dimensions,
  View,
  Text,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { theme } from '../../styles/theme';
import Button from '../../utils/customComponents/customButton/Button';
import MaskedView from '@react-native-masked-view/masked-view';
import axios from 'axios';
import CONFIG from '../../redux/config/Config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('screen');

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getDaysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(month, year) {
  return new Date(year, month, 1).getDay();
}

const AppointmentBooking = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { consultantId, image, name } = route.params || {};

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(null);
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [bookedAppointments, setBookedAppointments] = useState([]);
  const [groupedAppointments, setGroupedAppointments] = useState({});
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);

  const TIME_SLOTS = [
    '09:00~11:00 AM',
    '10:00~12:00 PM',
    '11:00~01:00 PM',
    '12:00~02:00 PM',
    '01:00~03:00 PM',
    '02:00~04:00 PM',
  ];

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        const response = await axios.get(
          `${CONFIG.BASE_URL}/appointment/get-appointments?providerId=${consultantId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.status === 200) {
          setBookedAppointments(response.data);
          const grouped = response.data.reduce((acc, appointment) => {
            const dateKey = new Date(appointment.date).toDateString();
            if (!acc[dateKey]) acc[dateKey] = [];
            acc[dateKey].push(appointment.timeSlot);
            return acc;
          }, {});
          setGroupedAppointments(grouped);
        }
      } catch (err) {
        console.error('Failed to fetch appointments:', err);
      }
    };
    fetchAppointments();
  }, []);

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDayOfMonth(month, year);
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);

  const calendarRows = Array.from(
    { length: Math.ceil(calendarDays.length / 7) },
    (_, i) => calendarDays.slice(i * 7, i * 7 + 7)
  );

  const isPastOrToday = day => {
    if (!day) return false;
    const thisDate = new Date(year, month, day);
    thisDate.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return thisDate <= now;
  };

  const handlePrevMonth = () => {
    setMonth(prev => (prev === 0 ? 11 : prev - 1));
    if (month === 0) setYear(y => y - 1);
    setSelectedDate(null);
    setSelectedTimeSlot(null);
  };

  const handleNextMonth = () => {
    setMonth(prev => (prev === 11 ? 0 : prev + 1));
    if (month === 11) setYear(y => y + 1);
    setSelectedDate(null);
    setSelectedTimeSlot(null);
  };

  const handleConfirm = async () => {
    if (!selectedDate || !selectedTimeSlot) {
      Alert.alert('Select date and time slot');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const payload = {
        providerId: consultantId,
        date: new Date(year, month, selectedDate),
        timeSlot: selectedTimeSlot,
      };
      const response = await axios.post(
        `${CONFIG.BASE_URL}/appointment/create-appointment`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 201) {
        Alert.alert('Appointment booked!');
        navigation.goBack();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Booking failed');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingBottom: Platform.OS === 'ios' ? 90 : 80 }}>
          <View style={styles.header}>
            <Image
              source={
                image
                  ? { uri: image }
                  : require('../../assets/placeHolder/default_avatar.png')
              }
              style={styles.image}
            />
            <MaskedView maskElement={<Text style={styles.nameMask}>{name}</Text>}>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}>
                <Text style={styles.name}>{name}</Text>
              </LinearGradient>
            </MaskedView>
          </View>

          <View style={styles.calendarContainer}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.calendarGradient}>
              <View style={styles.calendarHeader}>
                <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn}>
                  <Text style={styles.arrowText}>{'<'}</Text>
                </TouchableOpacity>
                <Text style={styles.monthText}>
                  {monthNames[month]} {year}
                </Text>
                <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn}>
                  <Text style={styles.arrowText}>{'>'}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.daysRow}>
                {DAYS.map(day => (
                  <Text key={day} style={styles.dayLabel}>
                    {day}
                  </Text>
                ))}
              </View>

              {calendarRows.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.daysRow}>
                  {row.map((item, colIdx) => {
                    const dateStr =
                      item !== null
                        ? new Date(year, month, item).toDateString()
                        : null;
                    const fullyBooked =
                      dateStr &&
                      groupedAppointments[dateStr]?.length === TIME_SLOTS.length;
                    const disabled = !item || isPastOrToday(item) || fullyBooked;

                    return (
                      <TouchableOpacity
                        key={colIdx}
                        style={[
                          styles.dateCell,
                          item === selectedDate && !disabled && styles.selectedDateCell,
                          disabled && { opacity: 0.3 },
                        ]}
                        disabled={disabled}
                        onPress={() => {
                          setSelectedDate(item);
                          setSelectedTimeSlot(null);
                        }}>
                        <Text
                          style={[
                            styles.dateText,
                            item === selectedDate && !disabled && styles.selectedDateText,
                          ]}>
                          {item || ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </LinearGradient>
          </View>

          <View style={styles.timeSlotSection}>
            <Text style={styles.timeTitle}>Select Time Slot</Text>
            <View style={styles.slotContainer}>
              {TIME_SLOTS.map((slot, index) => {
  const selectedFullDate =
    selectedDate !== null
      ? new Date(year, month, selectedDate).toDateString()
      : null;
  const isBooked =
    selectedFullDate &&
    groupedAppointments[selectedFullDate]?.includes(slot);
  const isSelected = selectedTimeSlot === slot;

  return (
    <TouchableOpacity
      key={index}
      disabled={isBooked}
      onPress={() => !isBooked && setSelectedTimeSlot(slot)}
      style={[styles.slotWrapper, { opacity: isBooked ? 0.4 : 1 }]}>
      {isSelected ? (
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.slotSelected}>
          <Text style={[styles.slotText, { color: '#fff' }]}>{slot}</Text>
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.slotOutline}>
          <View style={styles.slotInner}>
            <Text
              style={[
                styles.slotText,
                {
                  color: isBooked ? 'red' : '#000',
                  fontWeight: isBooked ? 'bold' : '600',
                },
              ]}>
              {slot}
            </Text>
          </View>
        </LinearGradient>
      )}
    </TouchableOpacity>
  );
})}

            </View>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            style={[{ backgroundColor: '#fff' }, styles.button]}
            textStyle={{ color: theme.colors.secondary, fontWeight: 'bold' }}
            isCancelButton={true}
          />
          <Button title="Confirm" onPress={handleConfirm} style={styles.button} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AppointmentBooking;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  image: {
    width: width * 0.48,
    height: width * 0.32,
    borderRadius: 8,
    marginRight: 18,
  },
  name: {
    fontSize: width * 0.07,
    fontWeight: 'bold',
    opacity: 0,
  },
  nameMask: {
    flex: 1,
    fontSize: width * 0.07,
    fontWeight: 'bold',
    color: 'black',
  },
  calendarContainer: { flex: 1.2, padding: 4 },
  calendarGradient: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: { fontSize: 18, color: theme.colors.primary },
  monthText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  dateCell: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: { color: '#fff', fontWeight: '500' },
  selectedDateCell: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDateText: { color: '#000', fontWeight: 'bold' },
  timeSlotSection: { flex: 0.6, alignItems: 'center', marginTop: 6 },
  timeTitle: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  slotContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 6,
    columnGap: 8,
    marginTop: 4,
  },
  slotWrapper: {
    width: (width - 80) / 3,
    alignItems: 'center',
  },
  slotOutline: {
    borderRadius: 18,
    padding: 1.5,
    width: '100%',
  },
  slotInner: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  slotSelected: {
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 18,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotText: {
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 13,
  },
  buttonRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
});
