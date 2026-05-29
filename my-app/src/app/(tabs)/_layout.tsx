import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import LocationBar from '@/components/userLocation';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#2563EB',
                tabBarInactiveTintColor: '#94A3B8',

                tabBarStyle: {
                    backgroundColor: '#FFFFFF',
                    borderTopWidth: 1,
                    borderTopColor: '#E2E8F0',
                    height: Platform.OS === 'ios' ? 90 : 68,
                    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
                    paddingTop: 8,

                    shadowColor: '#0F172A',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                    elevation: 10,
                },

                tabBarLabelStyle: {
                    fontSize: 11.5,
                    fontWeight: '600',
                    marginBottom: 4,
                },
            }}
        >

            {/* HOME */}
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'home' : 'home-outline'}
                            size={26}
                            color={color}
                        />
                    ),
                }}
            />

            {/* BOOKINGS */}
            <Tabs.Screen
                name="booking"
                options={{
                    title: 'Bookings',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'calendar' : 'calendar-outline'}
                            size={26}
                            color={color}
                        />
                    ),
                }}
            />

            {/* PETS */}
            <Tabs.Screen
                name="pets"
                options={{
                    title: 'Pets',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'paw' : 'paw-outline'}
                            size={26}
                            color={color}
                        />
                    ),
                }}
            />

            {/* SERVICES */}
            <Tabs.Screen
                name="services"
                options={{
                    title: 'Services',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'apps' : 'apps-outline'}
                            size={26}
                            color={color}
                        />
                    ),
                }}
            />

            {/* MENU */}
            <Tabs.Screen
                name="menu"
                options={{
                    title: 'Menu',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'menu' : 'menu-outline'}
                            size={26}
                            color={color}
                        />
                    ),
                }}
            />



            {/* HIDDEN SCREENS */}
            <Tabs.Screen name="cart" options={{ href: null }} />
            <Tabs.Screen name="messages" options={{ href: null }} />
            <Tabs.Screen name="tracking" options={{ href: null }} />


            <LocationBar />


        </Tabs>
    );
}