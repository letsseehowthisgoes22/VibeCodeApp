import React, { useState, useRef } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import * as ImageManipulator from "expo-image-manipulator";
import { useCardStore } from "../state/cardStore";
import { scanCard } from "../api/card-service";
import type { RootStackParamList } from "../navigation/RootNavigator";

type CameraScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Camera">;
};

export default function CameraScreen({ navigation }: CameraScreenProps) {
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);

  const setCurrentCard = useCardStore((s) => s.setCurrentCard);
  const setEnrichmentSuggestions = useCardStore((s) => s.setEnrichmentSuggestions);
  const setIsScanning = useCardStore((s) => s.setIsScanning);

  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-gray-900 items-center justify-center px-6">
        <Ionicons name="camera-outline" size={80} color="#9ca3af" />
        <Text className="text-white text-2xl font-bold mt-6 mb-3">
          Camera Access Required
        </Text>
        <Text className="text-gray-400 text-center mb-8">
          We need camera permission to scan business cards
        </Text>
        <Pressable
          onPress={requestPermission}
          className="bg-blue-600 px-8 py-4 rounded-2xl"
        >
          <Text className="text-white text-lg font-semibold">
            Grant Permission
          </Text>
        </Pressable>
        <Pressable
          onPress={() => navigation.goBack()}
          className="mt-6"
        >
          <Text className="text-gray-400 text-base">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const toggleFlash = () => {
    setFlash((current) => !current);
  };

  const processImage = async (imageUri: string) => {
    try {
      setIsCapturing(true);

      // Compress and optimize the image
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1200 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Show scanning state
      setIsScanning(true);

      // Call the API to scan the card
      const result = await scanCard(manipulatedImage.uri);

      setIsScanning(false);

      if (result.success) {
        // Create card object with image and parsed data
        setCurrentCard({
          id: Date.now().toString(),
          imageUri: manipulatedImage.uri,
          ...result.parsedData,
        });

        // Store enrichment suggestions separately
        if (result.enrichmentSuggestions) {
          setEnrichmentSuggestions(result.enrichmentSuggestions);
        }

        // Navigate to review screen
        navigation.navigate("Review");
      } else {
        Alert.alert("Scan Failed", result.error || "Could not parse business card");
      }
    } catch (error) {
      console.error("Error processing image:", error);
      Alert.alert("Error", "Failed to process image");
      setIsScanning(false);
    } finally {
      setIsCapturing(false);
    }
  };

  const pickFromLibrary = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photo library to select images"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to select image from library");
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (!photo) {
        Alert.alert("Error", "Failed to capture photo");
        setIsCapturing(false);
        return;
      }

      await processImage(photo.uri);
    } catch (error) {
      console.error("Error taking picture:", error);
      Alert.alert("Error", "Failed to capture photo");
      setIsScanning(false);
      setIsCapturing(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        enableTorch={flash}
      />

      {/* Overlay UI - Outside CameraView */}
      <View className="absolute top-0 left-0 right-0 bottom-0">
        {/* Top Bar */}
        <View className="flex-row justify-between items-center px-6 pt-14 pb-4">
          <Pressable
            onPress={() => navigation.goBack()}
            className="bg-black/50 rounded-full p-3"
          >
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
          <Text className="text-white text-lg font-semibold">
            Scan Business Card
          </Text>
          <Pressable
            onPress={toggleFlash}
            className="bg-black/50 rounded-full p-3"
          >
            <Ionicons
              name={flash ? "flash" : "flash-off"}
              size={28}
              color="white"
            />
          </Pressable>
        </View>

        {/* Card Alignment Guide */}
        <View className="flex-1 justify-center items-center px-8">
          <View className="w-full aspect-[1.6] border-4 border-white/70 rounded-3xl">
            <View className="absolute -top-3 -left-3 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl" />
            <View className="absolute -top-3 -right-3 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl" />
            <View className="absolute -bottom-3 -left-3 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl" />
            <View className="absolute -bottom-3 -right-3 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-2xl" />
          </View>
          <Text className="text-white text-center mt-6 text-base">
            Align card within the frame
          </Text>
        </View>

        {/* Bottom Controls */}
        <View className="pb-12 px-6">
          <View className="flex-row justify-around items-center">
            {/* Photo Library Button */}
            <Pressable
              onPress={pickFromLibrary}
              className="bg-black/50 rounded-full p-4"
            >
              <Ionicons name="images" size={32} color="white" />
            </Pressable>

            {/* Capture Button */}
            <Pressable
              onPress={takePicture}
              disabled={isCapturing}
              className="items-center"
            >
              <View className="w-20 h-20 rounded-full bg-white items-center justify-center">
                <View className="w-16 h-16 rounded-full border-4 border-gray-900" />
              </View>
            </Pressable>

            {/* Flip Camera Button */}
            <Pressable
              onPress={toggleCameraFacing}
              className="bg-black/50 rounded-full p-4"
            >
              <Ionicons name="camera-reverse" size={32} color="white" />
            </Pressable>
          </View>

          {isCapturing && (
            <Text className="text-white text-center mt-4 text-base">
              Processing...
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
