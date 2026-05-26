import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";
import WeatherScreen from "../screens/WeatherScreen";
import DocumentScreen from "../screens/DocumentScreen";
import StormLogScreen from "../screens/StormLogScreen";

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Tab.Navigator screenOptions={{ headerShown: true }}>
                <Tab.Screen name="Weather" component={WeatherScreen} options={{ tabBarIcon: () => <Text>Rain</Text> }} />
                <Tab.Screen name="Documents" component={DocumentScreen} options={{ tabBarIcon: () => <Text>Docs</Text> }} />
                <Tab.Screen name="Storm Log" component={StormLogScreen} options={{ tabBarIcon: () => <Text>Log</Text> }} />
            </Tab.Navigator>
        </NavigationContainer>
    );
}