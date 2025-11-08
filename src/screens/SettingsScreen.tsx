import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useSettingsStore } from "../state/settingsStore";
import type { RootStackParamList } from "../navigation/RootNavigator";

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Settings">;
};

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const settings = useSettingsStore((s) => s.settings);
  const setEmailSettings = useSettingsStore((s) => s.setEmailSettings);

  const [senderEmail, setSenderEmail] = useState(settings.email.senderEmail);
  const [senderName, setSenderName] = useState(settings.email.senderName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setEmailSettings({
      senderEmail,
      senderName,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const hasChanges =
    senderEmail !== settings.email.senderEmail ||
    senderName !== settings.email.senderName;

  return (
    <View className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <LinearGradient
          colors={["#1e40af", "#3b82f6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ paddingTop: insets.top }}
        >
          <View className="px-6 py-4 flex-row items-center justify-between">
            <Pressable
              onPress={() => navigation.goBack()}
              className="flex-row items-center"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
              <Text className="text-white text-base ml-2">Back</Text>
            </Pressable>
            <Text className="text-white text-lg font-semibold">Settings</Text>
            <View className="w-16" />
          </View>
        </LinearGradient>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Email Configuration Section */}
          <View className="px-6 py-6">
            <View className="flex-row items-center mb-4">
              <Ionicons name="mail" size={24} color="#3b82f6" />
              <Text className="text-gray-800 text-lg font-semibold ml-2">
                Email Configuration
              </Text>
            </View>

            <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={20} color="#3b82f6" />
                <Text className="text-blue-800 text-sm ml-2 flex-1">
                  Configure your sender email to enable email sending features. This
                  information will be used when sending follow-up emails from business
                  cards.
                </Text>
              </View>
            </View>

            <View className="mb-4">
              <Text className="text-gray-600 text-sm mb-2 font-medium">
                Your Name
              </Text>
              <View className="bg-white rounded-xl border border-gray-200 flex-row items-center px-4">
                <Ionicons name="person" size={20} color="#9ca3af" />
                <TextInput
                  value={senderName}
                  onChangeText={setSenderName}
                  placeholder="John Doe"
                  placeholderTextColor="#d1d5db"
                  className="flex-1 py-4 px-3 text-gray-900 text-base"
                />
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-gray-600 text-sm mb-2 font-medium">
                Your Email Address
              </Text>
              <View className="bg-white rounded-xl border border-gray-200 flex-row items-center px-4">
                <Ionicons name="mail-outline" size={20} color="#9ca3af" />
                <TextInput
                  value={senderEmail}
                  onChangeText={setSenderEmail}
                  placeholder="john@example.com"
                  placeholderTextColor="#d1d5db"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="flex-1 py-4 px-3 text-gray-900 text-base"
                />
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              onPress={handleSave}
              disabled={!hasChanges}
              className={`rounded-2xl py-4 items-center ${
                hasChanges ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              {saved ? (
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={20} color="white" />
                  <Text className="text-white text-lg font-semibold ml-2">
                    Saved!
                  </Text>
                </View>
              ) : (
                <Text className="text-white text-lg font-semibold">
                  Save Settings
                </Text>
              )}
            </Pressable>
          </View>

          {/* Email Templates Section */}
          <View className="px-6 pb-6">
            <View className="flex-row items-center mb-4">
              <Ionicons name="document-text" size={24} color="#3b82f6" />
              <Text className="text-gray-800 text-lg font-semibold ml-2">
                Email Templates
              </Text>
            </View>

            {settings.templates.map((template) => (
              <View
                key={template.id}
                className="bg-white rounded-xl border border-gray-200 p-4 mb-3"
              >
                <Text className="text-gray-800 text-base font-semibold mb-1">
                  {template.name}
                </Text>
                <Text className="text-gray-500 text-sm" numberOfLines={2}>
                  Subject: {template.subject}
                </Text>
              </View>
            ))}
          </View>

          {/* About Section */}
          <View className="px-6 pb-8">
            <View className="flex-row items-center mb-4">
              <Ionicons name="information-circle" size={24} color="#3b82f6" />
              <Text className="text-gray-800 text-lg font-semibold ml-2">
                About
              </Text>
            </View>

            <View className="bg-white rounded-xl border border-gray-200 p-4">
              <Text className="text-gray-800 text-base font-semibold mb-2">
                BizScan Pro v2.0.0
              </Text>
              <Text className="text-gray-500 text-sm">
                AI-powered business card scanner with intelligent data enrichment and
                email automation.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
