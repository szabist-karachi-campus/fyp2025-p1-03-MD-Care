import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  SafeAreaView,
  FlatList,
  Text,
  Image,
} from 'react-native';
import { theme } from '../../styles/theme';
import { globalStyles } from '../../styles/globalStyles';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import SecondaryHeader from '../../utils/customComponents/customHeaders/SecondaryHeader';
import Ionicons from 'react-native-vector-icons/Ionicons';
import InputField from '../../utils/customComponents/customInputField/InputField';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEvents } from '../../redux/slices/eventSlice';
import { fetchUserAppointments } from '../../redux/slices/appointmentSlice';

const { width, height } = Dimensions.get('screen');

const Notification = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const notifications = useSelector(state => state.events.events);
  const { appointments } = useSelector(state => state.appointments);
  const user = useSelector(state => state.auth.user);

  const [searchQuery, setSearchQuery] = useState('');
  console.log('User ID:', appointments);

  useFocusEffect(
    useCallback(() => {
      dispatch(getAllEvents());
      dispatch(fetchUserAppointments());
    }, [dispatch])
  );

  const userId = typeof user.id === 'object' ? user.id.$oid : user.id;

  const mergedItems = [
    ...(appointments || []).map(item => ({
      type: 'appointment',
      id: item._id,
      date: item.date,
      providerName: item?.providerId?.name,
      timeSlot: item.timeSlot,
    })),
    ...(notifications || [])
      .filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        item.interestedUsers?.some(u => {
          return typeof u === 'object' ? u.$oid === userId : u === userId;
        })
      )
      .map(item => ({
        type: 'event',
        id: item._id,
        name: item.name,
        date: item.date,
        image: item.image,
        details: item.details,
      })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  const isUpcomingEvent = date => new Date(date) >= new Date();

  const renderItem = ({ item }) => {
    if (item.type === 'event') {
      return (
        <View style={[styles.cardContainer, styles.highlightedContainer]}>
          <Text style={styles.cardTitle}>{item.name} 👋</Text>
          <View style={styles.cardContent}>
            <Image
              source={{ uri: item.image || 'https://placeholder.com/150' }}
              style={styles.cardImage}
            />
            <View style={styles.detailsContainer}>
              <Text
                style={[styles.cardDate, isUpcomingEvent(item.date) ? styles.upcomingEvent : styles.pastEvent]}
              >
                {new Date(item.date).toDateString()}
              </Text>
              <Text style={styles.cardMessage}>{item.details}</Text>
            </View>
          </View>
        </View>
      );
    } else if (item.type === 'appointment') {
      console.log('Appointment Item:', item);
      return (
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Appointment with {item?.providerName}</Text>
          <Text
            style={[styles.cardDate, isUpcomingEvent(item.date) ? styles.upcomingEvent : styles.pastEvent]}
          >
            {new Date(item.date).toDateString()} - {item.timeSlot}
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={[globalStyles.container, styles.primaryContainer]}>
      <View style={styles.headerContainer}>
        <SecondaryHeader
          headerTitle="NOTIFICATIONS"
          headerSubtitle="Stay Updated, Stay Informed!"
          titleColor="#07BBC6"
          subtitleColor="#035B60"
        />

        <View style={styles.searchContainer}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={'search'}
              size={width * 0.05}
              color={theme.colors.primary}
            />
          </View>
          <InputField
            placeholder="Search Notifications"
            placeholderTextColor={theme.colors.primary}
            backgroundColor={theme.colors.white}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={[styles.secondaryContainer,{
    paddingHorizontal: width * 0.024,

      }]}>
        <FlatList
          data={mergedItems}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{ paddingBottom: height * 0.02 }}
        />
      </View>
    </SafeAreaView>
  );
};

export default Notification;

const styles = StyleSheet.create({
  primaryContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  headerContainer: {},
  secondaryContainer: {
    flex: 1,
    marginTop: height * 0.01,
  },
  searchContainer: {
    paddingHorizontal: width * 0.024,
    paddingVertical: height * 0.02,
  },
  iconContainer: {
    position: 'absolute',
    left: width * 0.04,
    transform: [{ translateY: width * 0.12 }],
    zIndex: 8,
  },
  cardContainer: {
    backgroundColor: theme.colors.white,
    padding: width * 0.04,
    marginBottom: width * 0.05,
    borderRadius: 12,
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  highlightedContainer: {
    borderWidth: 2,
    borderColor: '#07BBC6',
    backgroundColor: '#e6fafa',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: width * 0.02,
  },
  cardImage: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: 10,
    marginRight: width * 0.04,
  },
  cardTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  detailsContainer: {
    flex: 1,
  },
  cardDate: {
    fontSize: width * 0.04,
    marginBottom: 4,
  },
  upcomingEvent: {
    color: 'green',
  },
  pastEvent: {
    color: 'gray',
  },
  cardMessage: {
    fontSize: width * 0.04,
    color: theme.colors.lightDark,
    flexShrink: 1,
  },
});