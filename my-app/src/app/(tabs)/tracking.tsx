// import React, { useEffect, useState } from 'react';
// import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import socket from '../../config/socket';
// import api from '../../config/api';
// import { TrackingMap } from '../../components/TrackingMap';

// type Coordinate = {
//     latitude: number;
//     longitude: number;
// };

// export default function TrackingScreen() {
//     const params = useLocalSearchParams();
//     const router = useRouter();
//     const [bookingId, setBookingId] = useState<string | null>(null);

//     const [currentLocation, setCurrentLocation] = useState<Coordinate | null>(null);
//     const [routeCoordinates, setRouteCoordinates] = useState<Coordinate[]>([]);
//     const [workerName, setWorkerName] = useState('Walker');
//     const [eta, setEta] = useState('15 mins');
//     const [loading, setLoading] = useState(true);

//     const findActiveBooking = async () => {
//         try {
//             setLoading(true);
//             const response = await api.get('/bookings');
//             if (response.data && response.data.success) {
//                 const active = response.data.bookings.find(
//                     (b: any) => b.bookingStatus === 'ongoing' || b.bookingStatus === 'assigned'
//                 );
//                 if (active) {
//                     setBookingId(active._id);
//                     const activeItem = active.items.find((i: any) => i.assignedWorker);
//                     if (activeItem?.assignedWorker) {
//                         setWorkerName(activeItem.assignedWorker.name);
//                     }
//                 } else {
//                     setBookingId(null);
//                 }
//             }
//         } catch (error) {
//             console.error('Error fetching active booking for map:', error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // 1. Resolve booking ID to track
//     useEffect(() => {
//         if (params.bookingId) {
//             setBookingId(params.bookingId as string);
//             setLoading(false);
//         } else {
//             findActiveBooking();
//         }
//     }, [params.bookingId]);

//     // 2. Connect Socket and Listen
//     useEffect(() => {
//         if (!bookingId) return;

//         // Fetch initial location if simulator already started
//         const fetchInitialState = async () => {
//             try {
//                 const response = await api.get(`/bookings/${bookingId}`);
//                 if (response.data && response.data.success) {
//                     const booking = response.data.booking;
//                     const activeItem = booking.items.find((i: any) => i.assignedWorker);
//                     if (activeItem?.assignedWorker) {
//                         setWorkerName(activeItem.assignedWorker.name);
//                     }
//                 }
//             } catch (err) {
//                 console.error('Failed to get initial booking details:', err);
//             }
//         };
//         fetchInitialState();

//         // Connect socket
//         socket.connect();
//         socket.emit('join_room', { bookingId });

//         // Listener for coordinate pushes
//         socket.on('location_update', (data) => {
//             if (data.bookingId === bookingId) {
//                 setCurrentLocation(data.currentLocation);
//                 setRouteCoordinates(data.routeCoordinates);
//                 if (data.eta) setEta(data.eta);
//             }
//         });

//         socket.on('tracking_ended', () => {
//             Alert.alert('Walk Completed', 'The provider has finished the walk!');
//             setCurrentLocation(null);
//             setRouteCoordinates([]);
//             setBookingId(null);
//             findActiveBooking();
//         });

//         return () => {
//             socket.emit('leave_room', { bookingId });
//             socket.off('location_update');
//             socket.off('tracking_ended');
//             socket.disconnect();
//         };
//     }, [bookingId]);

//     const renderEmptyState = () => (
//         <View style={styles.emptyContainer}>
//             <View style={styles.iconCircle}>
//                 <Ionicons name="map-outline" size={60} color="#6366F1" />
//             </View>
//             <Text style={styles.emptyTitle}>No Active Tracking</Text>
//             <Text style={styles.emptySubtitle}>
//                 You don't have any walks or taxi trips currently in progress.
//             </Text>
//             <TouchableOpacity style={styles.exploreBtn} onPress={() => router.push('/(tabs)/booking')} activeOpacity={0.8}>
//                 <Text style={styles.exploreBtnText}>Go to Bookings</Text>
//             </TouchableOpacity>
//         </View>
//     );

//     return (
//         <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
//             <View style={styles.header}>
//                 <Text style={styles.headerTitle}>Live GPS Map</Text>
//                 {bookingId && (
//                     <TouchableOpacity style={styles.chatShortcut} onPress={() => router.push({
//                         pathname: '/(tabs)/messages',
//                         params: { bookingId },
//                     })}>
//                         <Ionicons name="chatbubble-ellipses" size={22} color="#6366F1" />
//                     </TouchableOpacity>
//                 )}
//             </View>

//             {loading ? (
//                 <View style={styles.loadingContainer}>
//                     <ActivityIndicator size="large" color="#6366F1" />
//                 </View>
//             ) : !bookingId ? (
//                 renderEmptyState()
//             ) : (
//                 <View style={styles.mapWrapper}>
//                     <TrackingMap
//                         currentLocation={currentLocation}
//                         routeCoordinates={routeCoordinates}
//                         workerName={workerName}
//                         eta={eta}
//                     />
//                 </View>
//             )}
//         </SafeAreaView>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#F8FAFC',
//     },
//     header: {
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         paddingHorizontal: 20,
//         paddingVertical: 16,
//         backgroundColor: '#FFFFFF',
//         borderBottomWidth: 1,
//         borderBottomColor: '#F1F5F9',
//     },
//     headerTitle: {
//         fontSize: 20,
//         fontWeight: '800',
//         color: '#0F172A',
//     },
//     chatShortcut: {
//         padding: 4,
//     },
//     loadingContainer: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     mapWrapper: {
//         flex: 1,
//     },
//     emptyContainer: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         paddingHorizontal: 32,
//     },
//     iconCircle: {
//         width: 120,
//         height: 120,
//         borderRadius: 60,
//         backgroundColor: '#EEF2FF',
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginBottom: 20,
//     },
//     emptyTitle: {
//         fontSize: 20,
//         fontWeight: '800',
//         color: '#0F172A',
//         marginBottom: 8,
//     },
//     emptySubtitle: {
//         fontSize: 14,
//         color: '#64748B',
//         textAlign: 'center',
//         lineHeight: 20,
//         marginBottom: 24,
//     },
//     exploreBtn: {
//         backgroundColor: '#6366F1',
//         paddingVertical: 14,
//         paddingHorizontal: 32,
//         borderRadius: 12,
//     },
//     exploreBtnText: {
//         fontSize: 15,
//         fontWeight: '700',
//         color: '#FFFFFF',
//     },
// });

import React from "react";
import { View, Text } from "react-native";

export default function TrackingPlaceholder() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Tracking Screen (Under Construction)</Text>
    </View>
  );
}
