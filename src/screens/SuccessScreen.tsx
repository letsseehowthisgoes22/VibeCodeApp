import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
} from "react-native-reanimated";
import type { RootStackParamList } from "../navigation/RootNavigator";

type SuccessScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Success">;
  route: RouteProp<RootStackParamList, "Success">;
};

export default function SuccessScreen({ navigation, route }: SuccessScreenProps) {
  const { message } = route.params;

  const scale = useSharedValue(0);
  const checkmarkScale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Animate in the success checkmark
    checkmarkScale.value = withSequence(
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    // Animate in the container
    scale.value = withSpring(1, { damping: 15 });
    opacity.value = withDelay(100, withSpring(1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const checkmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkmarkScale.value }],
  }));

  const handleDone = () => {
    navigation.navigate("Home");
  };

  const handleScanAnother = () => {
    navigation.navigate("Camera");
  };

  return (
    <View className="flex-1">
      <LinearGradient
        colors={["#10b981", "#059669"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}
      >
        <View className="flex-1 px-6 justify-center items-center">
          <Animated.View style={containerStyle} className="items-center">
            {/* Success Checkmark */}
            <Animated.View
              style={[
                checkmarkStyle,
                {
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 32,
                },
              ]}
            >
              <View className="bg-white rounded-full w-24 h-24 items-center justify-center">
                <Ionicons name="checkmark" size={64} color="#10b981" />
              </View>
            </Animated.View>

            {/* Success Message */}
            <Text className="text-white text-3xl font-bold mb-4 text-center">
              Success!
            </Text>
            <Text className="text-white/90 text-lg text-center mb-12 px-8 leading-7">
              {message}
            </Text>

            {/* Action Buttons */}
            <View className="w-full">
              <Pressable
                onPress={handleScanAnother}
                className="bg-white rounded-2xl py-4 mb-4 items-center active:opacity-80"
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="camera"
                    size={24}
                    color="#10b981"
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-green-600 text-lg font-semibold">
                    Scan Another Card
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handleDone}
                className="bg-white/20 rounded-2xl py-4 items-center active:opacity-80"
              >
                <Text className="text-white text-lg font-semibold">
                  Done
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}
