import React, { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

const MEASUREMENTS = [
  {
    name: "Pit to Pit",
    firstPoint: "Tap the LEFT armpit.",
    secondPoint: "Tap the RIGHT armpit.",
  },
  {
    name: "Length",
    firstPoint: "Tap the top of the shirt.",
    secondPoint: "Tap the bottom hem.",
  },
  {
    name: "Shoulder",
    firstPoint: "Tap the LEFT shoulder seam.",
    secondPoint: "Tap the RIGHT shoulder seam.",
  },
  {
    name: "Sleeve",
    firstPoint: "Tap the shoulder seam.",
    secondPoint: "Tap the end of the sleeve.",
  },
  {
    name: "Hem",
    firstPoint: "Tap the LEFT bottom hem.",
    secondPoint: "Tap the RIGHT bottom hem.",
  },
];

const MAT_WIDTH_INCHES = 24;
const IMAGE_WIDTH = 330;
const IMAGE_HEIGHT = 430;

export default function App() {
  const [screen, setScreen] = useState("home");
  const [imageUri, setImageUri] = useState(null);
  const [currentMeasurementIndex, setCurrentMeasurementIndex] = useState(0);
  const [currentPoints, setCurrentPoints] = useState([]);
  const [results, setResults] = useState([]);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Camera permission is required.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      resetMeasurementFlow();
      setImageUri(result.assets[0].uri);
      setScreen("measure");
    }
  }

  async function choosePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      resetMeasurementFlow();
      setImageUri(result.assets[0].uri);
      setScreen("measure");
    }
  }

  function resetMeasurementFlow() {
    setCurrentMeasurementIndex(0);
    setCurrentPoints([]);
    setResults([]);
  }

  function handleImageTap(event) {
    if (currentPoints.length >= 2) {
      return;
    }

    const { locationX, locationY } = event.nativeEvent;
    setCurrentPoints([...currentPoints, { x: locationX, y: locationY }]);
  }

  function calculateCurrentMeasurement() {
    if (currentPoints.length !== 2) {
      return null;
    }

    const [a, b] = currentPoints;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);

    const pixelsPerInch = IMAGE_WIDTH / MAT_WIDTH_INCHES;
    return pixelDistance / pixelsPerInch;
  }

  function confirmMeasurement() {
    const inches = calculateCurrentMeasurement();

    if (!inches) {
      Alert.alert("Two points needed", "Please tap two points first.");
      return;
    }

    const measurementName = MEASUREMENTS[currentMeasurementIndex].name;

    setResults([
      ...results,
      {
        name: measurementName,
        value: inches,
        points: currentPoints,
      },
    ]);

    setCurrentPoints([]);

    if (currentMeasurementIndex < MEASUREMENTS.length - 1) {
      setCurrentMeasurementIndex(currentMeasurementIndex + 1);
    } else {
      setScreen("results");
    }
  }

  function undoLastPoint() {
    setCurrentPoints(currentPoints.slice(0, -1));
  }

  function resetCurrentPoints() {
    setCurrentPoints([]);
  }

  function resetAll() {
    setScreen("home");
    setImageUri(null);
    resetMeasurementFlow();
  }

  function getLineStyle() {
    if (currentPoints.length !== 2) {
      return null;
    }

    const [a, b] = currentPoints;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    return {
      width: length,
      left: a.x,
      top: a.y,
      transform: [{ rotate: `${angle}deg` }],
    };
  }

  if (screen === "home") {
    return (
      <View style={styles.container}>
        <Text style={styles.logo}>MeasureMate</Text>
        <Text style={styles.subtitle}>
          Fast clothing measurements for resellers.
        </Text>

        <Pressable style={styles.card} onPress={() => setScreen("shirt")}>
          <Text style={styles.cardTitle}>Measure Shirt</Text>
          <Text style={styles.cardText}>
            Chest, length, shoulder, sleeve, and hem.
          </Text>
        </Pressable>

        <Pressable style={styles.card}>
          <Text style={styles.cardTitle}>Measure Pants</Text>
          <Text style={styles.cardText}>Coming soon.</Text>
        </Pressable>

        <Pressable style={styles.card}>
          <Text style={styles.cardTitle}>History</Text>
          <Text style={styles.cardText}>Saved charts coming soon.</Text>
        </Pressable>
      </View>
    );
  }

  if (screen === "shirt") {
    return (
      <View style={styles.container}>
        <Text style={styles.pageTitle}>Measure Shirt</Text>
        <Text style={styles.subtitle}>Start with a clear flat-lay photo.</Text>

        <Pressable style={styles.primaryButton} onPress={takePhoto}>
          <Text style={styles.primaryButtonText}>Take Photo</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={choosePhoto}>
          <Text style={styles.secondaryButtonText}>Choose From Gallery</Text>
        </Pressable>

        <Pressable onPress={() => setScreen("home")}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  if (screen === "measure") {
    const currentMeasurement = MEASUREMENTS[currentMeasurementIndex];
    const prompt =
      currentPoints.length === 0
        ? currentMeasurement.firstPoint
        : currentMeasurement.secondPoint;

    const previewValue = calculateCurrentMeasurement();
    const lineStyle = getLineStyle();

    return (
      <ScrollView contentContainerStyle={styles.measureContainer}>
        <Text style={styles.stepText}>
          Step {currentMeasurementIndex + 1} of {MEASUREMENTS.length}
        </Text>

        <Text style={styles.pageTitle}>{currentMeasurement.name}</Text>
        <Text style={styles.prompt}>{prompt}</Text>

        <Pressable style={styles.imageWrapper} onPress={handleImageTap}>
          <Image source={{ uri: imageUri }} style={styles.image} />

          {lineStyle && <View style={[styles.measurementLine, lineStyle]} />}

          {currentPoints.map((point, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  left: point.x - 7,
                  top: point.y - 7,
                },
              ]}
            />
          ))}
        </Pressable>

        {previewValue && (
          <View style={styles.previewBox}>
            <Text style={styles.previewLabel}>Preview</Text>
            <Text style={styles.previewValue}>{previewValue.toFixed(1)}"</Text>
          </View>
        )}

        <View style={styles.actionRow}>
          <Pressable style={styles.smallButton} onPress={undoLastPoint}>
            <Text style={styles.smallButtonText}>Undo</Text>
          </Pressable>

          <Pressable style={styles.smallButton} onPress={resetCurrentPoints}>
            <Text style={styles.smallButtonText}>Reset</Text>
          </Pressable>
        </View>

        <Pressable
          style={[
            styles.primaryButton,
            currentPoints.length < 2 && styles.disabledButton,
          ]}
          onPress={confirmMeasurement}
        >
          <Text style={styles.primaryButtonText}>Confirm Measurement</Text>
        </Pressable>

        <Text style={styles.helperText}>
          Tap two points. Review the line, then confirm when it looks right.
        </Text>
      </ScrollView>
    );
  }

  if (screen === "results") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.logo}>Measurement Chart</Text>
        <Text style={styles.subtitle}>Review your flat-lay measurements.</Text>

        <View style={styles.resultBox}>
          {results.map((item, index) => (
            <View key={index} style={styles.resultRow}>
              <Text style={styles.resultName}>{item.name}</Text>
              <Text style={styles.resultValue}>{item.value.toFixed(1)}"</Text>
            </View>
          ))}
        </View>

        <View style={styles.copyBox}>
          <Text style={styles.copyTitle}>Copy for eBay</Text>
          {results.map((item, index) => (
            <Text key={index} style={styles.copyText}>
              {item.name}: {item.value.toFixed(1)}"
            </Text>
          ))}
        </View>

        <Pressable style={styles.primaryButton} onPress={resetAll}>
          <Text style={styles.primaryButtonText}>Measure Another Item</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 80,
    backgroundColor: "#F8F8F8",
  },
  measureContainer: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#F8F8F8",
  },
  logo: {
    fontSize: 34,
    fontWeight: "800",
    color: "#111",
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 28,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: "#111",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 14,
    width: "100%",
  },
  disabledButton: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#FFF",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    marginBottom: 22,
  },
  secondaryButtonText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
  },
  backText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
  },
  stepText: {
    fontSize: 14,
    color: "#777",
    marginBottom: 8,
  },
  prompt: {
    fontSize: 17,
    color: "#333",
    marginBottom: 18,
    textAlign: "center",
  },
  imageWrapper: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#EEE",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  dot: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#FF3B30",
    borderWidth: 2,
    borderColor: "#FFF",
    zIndex: 3,
  },
  measurementLine: {
    position: "absolute",
    height: 4,
    backgroundColor: "#2563FF",
    transformOrigin: "left center",
    zIndex: 2,
  },
  previewBox: {
    marginTop: 16,
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    alignItems: "center",
  },
  previewLabel: {
    fontSize: 13,
    color: "#777",
  },
  previewValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    marginBottom: 14,
    width: "100%",
  },
  smallButton: {
    flex: 1,
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDD",
    alignItems: "center",
  },
  smallButtonText: {
    fontWeight: "700",
    color: "#111",
  },
  helperText: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 20,
  },
  resultBox: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 18,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  resultName: {
    fontSize: 16,
    color: "#333",
  },
  resultValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111",
  },
  copyBox: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 18,
  },
  copyTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  copyText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 4,
  },
});