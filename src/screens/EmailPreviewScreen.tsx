import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useSettingsStore } from "../state/settingsStore";
import { useCardStore } from "../state/cardStore";
import { getOpenAIClient } from "../api/openai";
import { sendEmail } from "../api/email-service";
import type { RootStackParamList } from "../navigation/RootNavigator";

type EmailPreviewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "EmailPreview"
>;

export default function EmailPreviewScreen({
  navigation,
  route,
}: EmailPreviewScreenProps) {
  const insets = useSafeAreaInsets();
  const { template, cardData } = route.params;
  const settings = useSettingsStore((s) => s.settings);
  const resetCard = useCardStore((s) => s.resetCard);

  const [isGenerating, setIsGenerating] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [generatedSubject, setGeneratedSubject] = useState("");
  const [generatedBody, setGeneratedBody] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    generateEmail();
  }, []);

  const generateEmail = async () => {
    try {
      setIsGenerating(true);
      setError("");

      // Generate personalization snippet using AI
      const personalizationSnippet = await generatePersonalization();

      // Replace placeholders in template
      const subject = replacePlaceholders(template.subject, personalizationSnippet);
      const body = replacePlaceholders(template.body, personalizationSnippet);

      setGeneratedSubject(subject);
      setGeneratedBody(body);
    } catch (err) {
      console.error("Error generating email:", err);
      setError("Failed to generate email content. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generatePersonalization = async (): Promise<string> => {
    try {
      const openai = getOpenAIClient();

      const prompt = `You are an AI assistant helping to write a personalized email snippet for a business follow-up.

Contact Information:
- Name: ${cardData.name || "Unknown"}
- Title: ${cardData.title || "Unknown"}
- Company: ${cardData.company || "Unknown"}
- Email: ${cardData.email || "Unknown"}

Write a brief, natural 1-2 sentence personalization snippet that:
1. References something specific about their role or company
2. Creates a connection or shows genuine interest
3. Sounds conversational and friendly, not robotic
4. Does NOT include greetings or closings (this goes in the middle of an email)

Return ONLY the personalization snippet, nothing else.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-2024-11-20",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content?.trim() || "I look forward to connecting with you.";
    } catch (error) {
      console.error("Error generating personalization:", error);
      return "I look forward to connecting with you.";
    }
  };

  const replacePlaceholders = (text: string, personalization: string): string => {
    return text
      .replace(/\{name\}/g, cardData.name || "[Name]")
      .replace(/\{title\}/g, cardData.title || "[Title]")
      .replace(/\{company\}/g, cardData.company || "[Company]")
      .replace(/\{email\}/g, cardData.email || "[Email]")
      .replace(/\{sender_name\}/g, settings.email.senderName || "[Your Name]")
      .replace(/\{sender_email\}/g, settings.email.senderEmail || "[Your Email]")
      .replace(/\{event\}/g, "our recent meeting")
      .replace(/\{personalization_snippet\}/g, personalization);
  };

  const handleConfirmSend = async () => {
    try {
      setIsSending(true);

      const result = await sendEmail({
        cardData,
        emailContent: {
          from: {
            name: settings.email.senderName,
            email: settings.email.senderEmail,
          },
          to: {
            name: cardData.name || "Contact",
            email: cardData.email || "",
          },
          subject: generatedSubject,
          body: generatedBody,
        },
        templateId: template.id,
        confirmationStatus: true,
      });

      setIsSending(false);

      if (result.success) {
        // Reset card state
        resetCard();

        // Navigate to success
        navigation.navigate("Success", {
          message: result.message,
        });
      } else {
        alert(result.error || "Failed to send email");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      setIsSending(false);
      alert("An error occurred while sending the email");
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  if (isGenerating) {
    return (
      <View className="flex-1 bg-gray-50">
        <LinearGradient
          colors={["#1e40af", "#3b82f6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ paddingTop: insets.top }}
        >
          <View className="px-6 py-4">
            <Text className="text-white text-lg font-semibold text-center">
              Email Preview
            </Text>
          </View>
        </LinearGradient>

        <View className="flex-1 items-center justify-center px-6">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="text-gray-600 text-lg mt-4 text-center">
            Generating personalized email...
          </Text>
          <Text className="text-gray-400 text-sm mt-2 text-center">
            Using AI to craft the perfect message
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-gray-50">
        <LinearGradient
          colors={["#1e40af", "#3b82f6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ paddingTop: insets.top }}
        >
          <View className="px-6 py-4 flex-row items-center justify-between">
            <Pressable onPress={handleCancel} className="flex-row items-center">
              <Ionicons name="arrow-back" size={24} color="white" />
              <Text className="text-white text-base ml-2">Back</Text>
            </Pressable>
            <Text className="text-white text-lg font-semibold">Error</Text>
            <View className="w-16" />
          </View>
        </LinearGradient>

        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-gray-800 text-xl font-semibold mt-4 text-center">
            {error}
          </Text>
          <Pressable
            onPress={generateEmail}
            className="bg-blue-600 rounded-2xl py-4 px-8 mt-6"
          >
            <Text className="text-white text-lg font-semibold">Try Again</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={["#1e40af", "#3b82f6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ paddingTop: insets.top }}
      >
        <View className="px-6 py-4 flex-row items-center justify-between">
          <Pressable onPress={handleCancel} className="flex-row items-center">
            <Ionicons name="arrow-back" size={24} color="white" />
            <Text className="text-white text-base ml-2">Back</Text>
          </Pressable>
          <Text className="text-white text-lg font-semibold">Review Email</Text>
          <View className="w-16" />
        </View>
      </LinearGradient>

      {/* Warning Banner */}
      <View className="bg-amber-50 border-b border-amber-200 px-6 py-4">
        <View className="flex-row items-start">
          <Ionicons name="warning" size={20} color="#f59e0b" />
          <View className="flex-1 ml-3">
            <Text className="text-amber-800 text-sm font-semibold mb-1">
              Review Before Sending
            </Text>
            <Text className="text-amber-700 text-xs">
              Please carefully review the AI-generated content below. Tap &quot;Confirm & Send&quot; only when you are ready to send this email.
            </Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Email Metadata */}
        <View className="px-6 py-6">
          <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center mb-3">
              <Ionicons name="mail-outline" size={20} color="#6b7280" />
              <Text className="text-gray-600 text-sm font-semibold ml-2">
                EMAIL DETAILS
              </Text>
            </View>

            <View className="mb-3">
              <Text className="text-gray-500 text-xs mb-1">From</Text>
              <Text className="text-gray-900 text-base">
                {settings.email.senderName} ({settings.email.senderEmail})
              </Text>
            </View>

            <View>
              <Text className="text-gray-500 text-xs mb-1">To</Text>
              <Text className="text-gray-900 text-base">
                {cardData.name} ({cardData.email})
              </Text>
            </View>
          </View>

          {/* Email Subject */}
          <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center mb-2">
              <Ionicons name="text-outline" size={20} color="#6b7280" />
              <Text className="text-gray-600 text-sm font-semibold ml-2">
                SUBJECT
              </Text>
            </View>
            <Text className="text-gray-900 text-base">{generatedSubject}</Text>
          </View>

          {/* Email Body */}
          <View className="bg-white rounded-2xl border border-gray-200 p-4">
            <View className="flex-row items-center mb-3">
              <Ionicons name="document-text-outline" size={20} color="#6b7280" />
              <Text className="text-gray-600 text-sm font-semibold ml-2">
                MESSAGE
              </Text>
            </View>
            <Text className="text-gray-900 text-base leading-6">
              {generatedBody}
            </Text>
          </View>

          {/* AI Badge */}
          <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
            <View className="flex-row items-center">
              <Ionicons name="sparkles" size={20} color="#3b82f6" />
              <Text className="text-blue-800 text-xs ml-2 flex-1">
                This email was personalized using AI based on the contact information from the business card.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View
        className="bg-white border-t border-gray-200 px-6"
        style={{ paddingBottom: insets.bottom + 16, paddingTop: 16 }}
      >
        <Pressable
          onPress={handleConfirmSend}
          disabled={isSending}
          className={`rounded-2xl py-4 items-center mb-3 ${
            isSending ? "bg-green-400" : "bg-green-600 active:opacity-80"
          }`}
        >
          {isSending ? (
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="white" />
              <Text className="text-white text-lg font-semibold ml-2">
                Sending...
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Ionicons name="checkmark-circle" size={20} color="white" />
              <Text className="text-white text-lg font-semibold ml-2">
                Confirm & Send Email
              </Text>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={handleCancel}
          disabled={isSending}
          className={`rounded-2xl py-4 items-center ${
            isSending ? "bg-gray-100" : "bg-gray-200 active:opacity-80"
          }`}
        >
          <Text className={`text-lg font-semibold ${
            isSending ? "text-gray-400" : "text-gray-800"
          }`}>
            Cancel / Go Back
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
