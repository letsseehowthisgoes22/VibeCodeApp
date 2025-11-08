import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useCardStore } from "../state/cardStore";
import type { RootStackParamList } from "../navigation/RootNavigator";

type ReviewScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Review">;
};

export default function ReviewScreen({ navigation }: ReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const currentCard = useCardStore((s) => s.currentCard);
  const setCurrentCard = useCardStore((s) => s.setCurrentCard);

  const [name, setName] = useState(currentCard?.name || "");
  const [title, setTitle] = useState(currentCard?.title || "");
  const [company, setCompany] = useState(currentCard?.company || "");
  const [email, setEmail] = useState(currentCard?.email || "");
  const [phone, setPhone] = useState(currentCard?.phone || "");
  const [website, setWebsite] = useState(currentCard?.website || "");
  const [address, setAddress] = useState(currentCard?.address || "");
  const [notes, setNotes] = useState(currentCard?.notes || "");

  if (!currentCard) {
    navigation.navigate("Home");
    return null;
  }

  const handleContinue = () => {
    // Update the card with edited data
    setCurrentCard({
      ...currentCard,
      name,
      title,
      company,
      email,
      phone,
      website,
      address,
      notes,
    });

    // Navigate to action selection
    navigation.navigate("Action");
  };

  const handleRetake = () => {
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1">
            {/* Header */}
            <LinearGradient
              colors={["#1e40af", "#3b82f6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ paddingTop: insets.top }}
            >
              <View className="px-6 py-4 flex-row items-center justify-between">
                <Pressable onPress={handleRetake} className="flex-row items-center">
                  <Ionicons name="arrow-back" size={24} color="white" />
                  <Text className="text-white text-base ml-2">Retake</Text>
                </Pressable>
                <Text className="text-white text-lg font-semibold">
                  Review & Edit
                </Text>
                <View className="w-16" />
              </View>
            </LinearGradient>

            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Card Image Preview */}
              <View className="px-6 py-6">
                <View className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <Image
                    source={{ uri: currentCard.imageUri }}
                    style={{ width: "100%", aspectRatio: 1.6 }}
                    contentFit="cover"
                  />
                </View>
              </View>

              {/* Parsed Data Form */}
              <View className="px-6 pb-6">
                <Text className="text-gray-700 text-sm font-semibold mb-4">
                  CONTACT INFORMATION
                </Text>

                <InputField
                  label="Full Name"
                  value={name}
                  onChangeText={setName}
                  placeholder="John Smith"
                  icon="person"
                />

                <InputField
                  label="Job Title"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Senior Product Manager"
                  icon="briefcase"
                />

                <InputField
                  label="Company"
                  value={company}
                  onChangeText={setCompany}
                  placeholder="TechCorp Industries"
                  icon="business"
                />

                <InputField
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="john.smith@company.com"
                  icon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <InputField
                  label="Phone"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+1 (555) 123-4567"
                  icon="call"
                  keyboardType="phone-pad"
                />

                <InputField
                  label="Website"
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="www.company.com"
                  icon="globe"
                  keyboardType="url"
                  autoCapitalize="none"
                />

                <InputField
                  label="Address"
                  value={address}
                  onChangeText={setAddress}
                  placeholder="123 Business Ave, San Francisco, CA"
                  icon="location"
                  multiline
                />

                <InputField
                  label="Notes (Optional)"
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Add any additional notes..."
                  icon="document-text"
                  multiline
                />
              </View>
            </ScrollView>

            {/* Bottom Action Button */}
            <View
              className="bg-white border-t border-gray-200 px-6"
              style={{ paddingBottom: insets.bottom + 16, paddingTop: 16 }}
            >
              <Pressable
                onPress={handleContinue}
                className="bg-blue-600 rounded-2xl py-4 items-center active:opacity-80"
              >
                <Text className="text-white text-lg font-semibold">
                  Continue
                </Text>
              </Pressable>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
}

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  icon: keyof typeof Ionicons.glyphMap;
  keyboardType?: "default" | "email-address" | "phone-pad" | "url";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  multiline?: boolean;
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  keyboardType = "default",
  autoCapitalize = "words",
  multiline = false,
}: InputFieldProps) {
  return (
    <View className="mb-4">
      <Text className="text-gray-600 text-sm mb-2 font-medium">{label}</Text>
      <View className="bg-white rounded-xl border border-gray-200 flex-row items-center px-4">
        <Ionicons name={icon} size={20} color="#9ca3af" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#d1d5db"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          className="flex-1 py-4 px-3 text-gray-900 text-base"
          style={multiline ? { minHeight: 80, textAlignVertical: "top" } : {}}
        />
      </View>
    </View>
  );
}
