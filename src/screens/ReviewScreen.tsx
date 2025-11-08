import React, { useState, useEffect } from "react";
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
  const enrichmentSuggestions = useCardStore((s) => s.enrichmentSuggestions);
  const setCurrentCard = useCardStore((s) => s.setCurrentCard);

  console.log("[REVIEW SCREEN] currentCard:", currentCard);
  console.log("[REVIEW SCREEN] enrichmentSuggestions:", enrichmentSuggestions);

  const [name, setName] = useState(currentCard?.name || "");
  const [title, setTitle] = useState(currentCard?.title || "");
  const [company, setCompany] = useState(currentCard?.company || "");
  const [email, setEmail] = useState(currentCard?.email || "");
  const [phone, setPhone] = useState(currentCard?.phone || "");
  const [website, setWebsite] = useState(currentCard?.website || "");
  const [address, setAddress] = useState(currentCard?.address || "");
  const [notes, setNotes] = useState(currentCard?.notes || "");

  // Track which AI suggestions are approved
  const [approvedSuggestions, setApprovedSuggestions] = useState<{
    company: boolean;
    website: boolean;
    industry: boolean;
    linkedinUrl: boolean;
  }>({
    company: false,
    website: false,
    industry: false,
    linkedinUrl: false,
  });

  // Navigate to Home if no card data
  useEffect(() => {
    if (!currentCard) {
      navigation.navigate("Home");
    }
  }, [currentCard, navigation]);

  if (!currentCard) {
    return null;
  }

  const handleContinue = () => {
    // Merge approved AI suggestions into the card data
    const updatedCard = {
      ...currentCard,
      name,
      title,
      company: approvedSuggestions.company && enrichmentSuggestions?.company
        ? enrichmentSuggestions.company
        : company,
      email,
      phone,
      website: approvedSuggestions.website && enrichmentSuggestions?.website
        ? enrichmentSuggestions.website
        : website,
      address,
      notes: [
        notes,
        approvedSuggestions.industry && enrichmentSuggestions?.industry
          ? `Industry: ${enrichmentSuggestions.industry}`
          : "",
        approvedSuggestions.linkedinUrl && enrichmentSuggestions?.linkedinUrl
          ? `LinkedIn: ${enrichmentSuggestions.linkedinUrl}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    };

    setCurrentCard(updatedCard);

    // Navigate to action selection
    navigation.navigate("Action");
  };

  const handleRetake = () => {
    navigation.goBack();
  };

  const toggleSuggestion = (field: keyof typeof approvedSuggestions) => {
    setApprovedSuggestions((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const hasSuggestions = enrichmentSuggestions && Object.keys(enrichmentSuggestions).length > 0;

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
                  suggestion={enrichmentSuggestions?.company}
                  isSuggestionApproved={approvedSuggestions.company}
                  onToggleSuggestion={() => toggleSuggestion("company")}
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
                  suggestion={enrichmentSuggestions?.website}
                  isSuggestionApproved={approvedSuggestions.website}
                  onToggleSuggestion={() => toggleSuggestion("website")}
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

                {/* AI Enrichment Suggestions Section */}
                {hasSuggestions && (
                  <View className="mt-6">
                    <View className="flex-row items-center mb-4">
                      <Ionicons name="sparkles" size={20} color="#3b82f6" />
                      <Text className="text-gray-700 text-sm font-semibold ml-2">
                        AI ENRICHMENT SUGGESTIONS
                      </Text>
                    </View>

                    {enrichmentSuggestions?.industry && (
                      <SuggestionCard
                        label="Industry"
                        value={enrichmentSuggestions.industry}
                        icon="business-outline"
                        isApproved={approvedSuggestions.industry}
                        onToggle={() => toggleSuggestion("industry")}
                      />
                    )}

                    {enrichmentSuggestions?.linkedinUrl && (
                      <SuggestionCard
                        label="LinkedIn"
                        value={enrichmentSuggestions.linkedinUrl}
                        icon="logo-linkedin"
                        isApproved={approvedSuggestions.linkedinUrl}
                        onToggle={() => toggleSuggestion("linkedinUrl")}
                      />
                    )}

                    <View className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <View className="flex-row items-start">
                        <Ionicons name="information-circle" size={20} color="#3b82f6" />
                        <Text className="text-blue-800 text-xs ml-2 flex-1">
                          Select the checkmarks to approve AI suggestions. Approved data will be
                          merged with your contact information.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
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
  suggestion?: string;
  isSuggestionApproved?: boolean;
  onToggleSuggestion?: () => void;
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
  suggestion,
  isSuggestionApproved,
  onToggleSuggestion,
}: InputFieldProps) {
  const hasSuggestion = suggestion && suggestion !== value;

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

      {/* AI Suggestion for this field */}
      {hasSuggestion && (
        <Pressable
          onPress={onToggleSuggestion}
          className="mt-2 bg-blue-50 border border-blue-200 rounded-xl p-3 flex-row items-center"
        >
          <View
            className={`w-6 h-6 rounded-md border-2 items-center justify-center mr-3 ${
              isSuggestionApproved
                ? "bg-blue-600 border-blue-600"
                : "bg-white border-gray-300"
            }`}
          >
            {isSuggestionApproved && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
          </View>
          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              <Ionicons name="sparkles" size={14} color="#3b82f6" />
              <Text className="text-blue-600 text-xs font-semibold ml-1">
                AI SUGGESTION
              </Text>
            </View>
            <Text className="text-gray-800 text-sm">{suggestion}</Text>
          </View>
        </Pressable>
      )}
    </View>
  );
}

interface SuggestionCardProps {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  isApproved: boolean;
  onToggle: () => void;
}

function SuggestionCard({
  label,
  value,
  icon,
  isApproved,
  onToggle,
}: SuggestionCardProps) {
  return (
    <Pressable
      onPress={onToggle}
      className="mb-3 bg-white border border-gray-200 rounded-xl p-4"
    >
      <View className="flex-row items-start">
        <View
          className={`w-6 h-6 rounded-md border-2 items-center justify-center mr-3 mt-0.5 ${
            isApproved
              ? "bg-blue-600 border-blue-600"
              : "bg-white border-gray-300"
          }`}
        >
          {isApproved && (
            <Ionicons name="checkmark" size={16} color="white" />
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <Ionicons name={icon} size={16} color="#6b7280" />
            <Text className="text-gray-600 text-xs font-semibold ml-2">
              {label.toUpperCase()}
            </Text>
          </View>
          <Text className="text-gray-900 text-base">{value}</Text>
        </View>
      </View>
    </Pressable>
  );
}
