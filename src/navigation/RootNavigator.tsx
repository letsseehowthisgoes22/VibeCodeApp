import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import CameraScreen from "../screens/CameraScreen";
import ReviewScreen from "../screens/ReviewScreen";
import ActionScreen from "../screens/ActionScreen";
import SuccessScreen from "../screens/SuccessScreen";
import SettingsScreen from "../screens/SettingsScreen";
import EmailPreviewScreen from "../screens/EmailPreviewScreen";

export type RootStackParamList = {
  Home: undefined;
  Camera: undefined;
  Review: undefined;
  Action: undefined;
  Success: { message: string };
  Settings: undefined;
  Templates: undefined;
  EmailPreview: {
    template: {
      id: string;
      name: string;
      subject: string;
      body: string;
    };
    cardData: {
      name?: string;
      title?: string;
      company?: string;
      email?: string;
    };
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Camera" component={CameraScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} />
      <Stack.Screen name="Action" component={ActionScreen} />
      <Stack.Screen
        name="Success"
        component={SuccessScreen}
        options={{
          animation: "fade",
          presentation: "modal",
        }}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen
        name="EmailPreview"
        component={EmailPreviewScreen}
        options={{
          presentation: "modal",
        }}
      />
    </Stack.Navigator>
  );
}
