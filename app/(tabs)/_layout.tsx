import { Tabs } from 'expo-router'
import React from 'react'
import { StyleSheet, View, Text } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

import { HomeIcon, MessageIcon, MyIcon, VideoIcon } from '@/components/icon'

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#FFFFFF',
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: '#1C1E22E5',
          height: 83,
          padding: 4,
        },
        tabBarLabelStyle: {
          color: '#FFFFFF',
          fontSize: 10,
          fontWeight: '400',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          tabBarLabel: ({ focused }: { focused: boolean }) => (focused ? null : <Text style={styles.tabLabel}>首页</Text>),
          tabBarIcon: ({ focused }: { focused: boolean }) => {
            if (focused) {
              return (
                <LinearGradient colors={['#9966FF', '#FF6699', '#FF9966']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.iconContainer}>
                  <HomeIcon />
                </LinearGradient>
              )
            }
            return (
              <View style={{ opacity: 0.6 }}>
                <HomeIcon />
              </View>
            )
          },
        }}
      />
      <Tabs.Screen
        name="video"
        options={{
          title: '视频',
          tabBarLabel: ({ focused }: { focused: boolean }) => (focused ? null : <Text style={styles.tabLabel}>视频</Text>),
          tabBarIcon: ({ focused }: { focused: boolean }) => {
            if (focused) {
              return (
                <LinearGradient colors={['#9966FF', '#FF6699', '#FF9966']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.iconContainer}>
                  <VideoIcon />
                </LinearGradient>
              )
            }
            return (
              <View style={{ opacity: 0.6 }}>
                <VideoIcon />
              </View>
            )
          },
        }}
      />
      <Tabs.Screen
        name="tab2"
        options={{
          title: '消息',
          tabBarLabel: ({ focused }: { focused: boolean }) => (focused ? null : <Text style={styles.tabLabel}>消息</Text>),
          tabBarIcon: ({ focused }: { focused: boolean }) => {
            if (focused) {
              return (
                <LinearGradient colors={['#9966FF', '#FF6699', '#FF9966']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.iconContainer}>
                  <MessageIcon />
                </LinearGradient>
              )
            }
            return (
              <View style={{ opacity: focused ? 1 : 0.6 }}>
                <MessageIcon />
              </View>
            )
          },
        }}
      />
      <Tabs.Screen
        name="my"
        options={{
          title: '我的',
          tabBarLabel: ({ focused }: { focused: boolean }) => (focused ? null : <Text style={styles.tabLabel}>我的</Text>),
          tabBarIcon: ({ focused }: { focused: boolean }) => {
            if (focused) {
              return (
                <LinearGradient colors={['#9966FF', '#FF6699', '#FF9966']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.iconContainer}>
                  <MyIcon />
                </LinearGradient>
              )
            }
            return (
              <View style={{ opacity: focused ? 1 : 0.6 }}>
                <MyIcon />
              </View>
            )
          },
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 87,
    height: 41,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
  },
  tabLabel: {
    fontSize: 10,
    color: '#FFFFFF',
    textAlign: 'center',
  },
})
