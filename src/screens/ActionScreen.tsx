import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useCardStore } from "../state/cardStore";
import { useSettingsStore } from "../state/settingsStore";
import { processCard } from "../api/card-service";
import type { RootStackParamList } from "../navigation/RootNavigator";
import type { ActionType } from "../types/card";

type ActionScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Action">;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ActionScreen({ navigation }: ActionScreenProps) {
  const insets = useSafeAreaInsets();
  const currentCard = useCardStore((s) => s.currentCard);
  const setIsProcessing = useCardStore((s) => s.setIsProcessing);
  const resetCard = useCardStore((s) => s.resetCard);
  const settings = useSettingsStore((s) => s.settings);
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);

  // Navigate to Home if no card data
  useEffect(() => {
    if (!currentCard) {
      navigation.navigate("Home");
    }
  }, [currentCard, navigation]);

  if (!currentCard) {
    return null;
  }

  const handleActionSelect = async (actionType: ActionType) => {
    setSelectedAction(actionType);

    if (actionType === "SAVE_ONLY") {
      // For save only, process immediately
      setIsProcessing(true);

      try {
        const result = await processCard({
          cardData: currentCard,
          actionType,
        });

        setIsProcessing(false);

        if (result.success) {
          navigation.navigate("Success", { message: result.message });
          setTimeout(() => resetCard(), 500);
        } else {
          alert(result.error || "Failed to save card");
          setSelectedAction(null);
        }
      } catch (error) {
        console.error("Error processing card:", error);
        setIsProcessing(false);
        setSelectedAction(null);
        alert("An error occurred while saving");
      }
    } else {
      // For email actions, navigate to email preview
      const templateId = actionType === "SEND_EMAIL_1" ? "template_1" : "template_2";
      const template = settings.templates.find((t) => t.id === templateId);

      if (!template) {
        alert("Email template not found");
        setSelectedAction(null);
        return;
      }

      if (!settings.email.senderEmail || !settings.email.senderName) {
        alert("Please configure your email settings first");
        navigation.navigate("Settings");
        setSelectedAction(null);
        return;
      }

      // Navigate to email preview
      navigation.navigate("EmailPreview", {
        template,
        cardData: {
          name: currentCard.name,
          title: currentCard.title,
          company: currentCard.company,
          email: currentCard.email,
        },
      });
      setSelectedAction(null);
    }
  };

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
          <Pressable
            onPress={() => navigation.goBack()}
            className="flex-row items-center"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
            <Text className="text-white text-base ml-2">Back</Text>
          </Pressable>
          <Text className="text-white text-lg font-semibold">
            Choose Action
          </Text>
          <View className="w-16" />
        </View>
      </LinearGradient>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-8">
          {/* Title */}
          <Text className="text-gray-900 text-2xl font-bold mb-2">
            What would you like to do?
          </Text>
          <Text className="text-gray-600 text-base mb-8">
            Select how you want to process this business card
          </Text>

          {/* Action Cards */}
          <ActionCard
            icon="save"
            title="Save Only"
            description="Save this contact to your CRM without sending any emails"
            color="#10b981"
            onPress={() => handleActionSelect("SAVE_ONLY")}
            disabled={selectedAction === "SAVE_ONLY"}
          />

          <ActionCard
            icon="mail"
            title="Save & Send Template 1"
            description="Save contact and automatically send your first email template"
            color="#3b82f6"
            onPress={() => handleActionSelect("SEND_EMAIL_1")}
            disabled={selectedAction !== null}
          />

          <ActionCard
            icon="paper-plane"
            title="Save & Send Template 2"
            description="Save contact and automatically send your second email template"
            color="#8b5cf6"
            onPress={() => handleActionSelect("SEND_EMAIL_2")}
            disabled={selectedAction !== null}
          />
        </View>
      </ScrollView>
    </View>
  );
}

interface ActionCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
  onPress: () => void;
  disabled: boolean;
}

function ActionCard({
  icon,
  title,
  description,
  color,
  onPress,
  disabled,
}: ActionCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.98, { damping: 15 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={animatedStyle}
      className="mb-4"
    >
      <View
        className={`bg-white rounded-3xl shadow-lg overflow-hidden ${
          disabled ? "opacity-60" : ""
        }`}
      >
        <View className="flex-row items-center p-6">
          <View
            className="w-16 h-16 rounded-2xl items-center justify-center mr-4"
            style={{ backgroundColor: `${color}20` }}
          >
            <Ionicons name={icon} size={32} color={color} />
          </View>
          <View className="flex-1">
            <Text className="text-gray-900 text-xl font-bold mb-1">
              {title}
            </Text>
            <Text className="text-gray-600 text-sm leading-5">
              {description}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#d1d5db" />
        </View>
      </View>
    </AnimatedPressable>
  );
}
