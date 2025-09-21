import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Save, Wifi, WifiOff, Zap } from 'lucide-react-native';

interface RecognitionData {
  text: string;
  timestamp: number;
  confidence?: number;
}

export default function WriteTab() {
  const [recognizedText, setRecognizedText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [sessionData, setSessionData] = useState<RecognitionData[]>([]);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://10.37.28.160:8000/ws');

    ws.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

   
   
ws.current.onmessage = (event) => {
  console.log('Received message:', event.data);
  setIsRecognizing(false);
  // Assuming prediction is a single string or number
  setRecognizedText((prev) => prev + event.data.toString());
};
ws.current.onerror = (error) => {
  console.error('WebSocket error:', error);
  setError('WebSocket error - Check connection');
  setIsConnected(false);
  setIsRecognizing(false);
};


    ws.current.onclose = () => {
      console.log('WebSocket connection closed');
      setIsConnected(false);
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const saveCurrentSession = async () => {
    if (!recognizedText.trim()) {
      Alert.alert('Nothing to Save', 'Please write something first.');
      return;
    }

    try {
      const timestamp = Date.now();
      const savedDocument = {
        id: timestamp,
        title: `Document ${new Date(timestamp).toLocaleDateString()}`,
        content: recognizedText,
        createdAt: timestamp,
        sessionData,
      };

      const existingDocs = await AsyncStorage.getItem('savedDocuments');
      const documents = existingDocs ? JSON.parse(existingDocs) : [];
      documents.unshift(savedDocument);

      await AsyncStorage.setItem('savedDocuments', JSON.stringify(documents));

      Alert.alert('Saved!', 'Your text has been saved successfully.');
      setRecognizedText('');
      setSessionData([]);
    } catch (err) {
      Alert.alert('Error', 'Failed to save document.');
    }
  };

  const clearSession = () => {
    Alert.alert('Clear Session', 'Are you sure you want to clear all recognized text?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setRecognizedText('');
          setSessionData([]);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Smart Pen</Text>
          <View style={styles.statusRow}>
            {isConnected ? (
              <View style={styles.statusConnected}>
                <Wifi size={16} color="#10B981" />
                <Text style={styles.statusTextConnected}>Connected</Text>
              </View>
            ) : (
              <View style={styles.statusDisconnected}>
                <WifiOff size={16} color="#EF4444" />
                <Text style={styles.statusTextDisconnected}>Offline</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.saveButton} onPress={saveCurrentSession}>
            <Save size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.recognitionArea}>
        <View style={styles.recognitionHeader}>
          <Text style={styles.recognitionTitle}>Live Recognition</Text>
          {isRecognizing && (
            <View style={styles.recognizingIndicator}>
              <ActivityIndicator size="small" color="#8B5CF6" />
              <Zap size={16} color="#8B5CF6" />
            </View>
          )}
        </View>

        <ScrollView
          style={styles.textArea}
          contentContainerStyle={styles.textAreaContent}
          showsVerticalScrollIndicator={false}
        >
          {recognizedText ? (
            <Text style={styles.recognizedText}>{recognizedText}</Text>
          ) : (
            <Text style={styles.placeholderText}>Start writing with your smart pen...</Text>
          )}
        </ScrollView>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionButton, styles.clearButton]} onPress={clearSession}>
          <Text style={styles.clearButtonText}>Clear Session</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionButton, styles.saveButtonLarge]} onPress={saveCurrentSession}>
          <Save size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>Save Document</Text>
        </TouchableOpacity>
      </View>

      {sessionData.length > 0 && (
        <View style={styles.sessionStats}>
          <Text style={styles.sessionStatsText}>{sessionData.length} characters recognized</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerLeft: { flex: 1 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1E293B', marginBottom: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusConnected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDisconnected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTextConnected: { fontSize: 12, fontWeight: '600', color: '#10B981', marginLeft: 4 },
  statusTextDisconnected: { fontSize: 12, fontWeight: '600', color: '#EF4444', marginLeft: 4 },
  headerActions: { flexDirection: 'row', gap: 12 },
  saveButton: {
    backgroundColor: '#3B82F6',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  recognitionArea: {
    flex: 1,
    margin: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  recognitionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  recognitionTitle: { fontSize: 18, fontWeight: '700', color: '#374151' },
  recognizingIndicator: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textArea: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#E5E7EB' },
  textAreaContent: { minHeight: 200 },
  recognizedText: { fontSize: 18, lineHeight: 28, color: '#111827', letterSpacing: 0.5 },
  placeholderText: { fontSize: 16, color: '#9CA3AF', fontStyle: 'italic', textAlign: 'center', marginTop: 60 },
  errorContainer: { marginTop: 12, padding: 12, backgroundColor: '#FEE2E2', borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#EF4444' },
  errorText: { color: '#DC2626', fontSize: 14, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 12, padding: 20, paddingBottom: 32 },
  actionButton: { flex: 1, paddingVertical: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  clearButton: { backgroundColor: '#F3F4F6', borderWidth: 2, borderColor: '#D1D5DB' },
  clearButtonText: { color: '#6B7280', fontSize: 16, fontWeight: '600' },
  saveButtonLarge: {
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  sessionStats: { paddingHorizontal: 20, paddingBottom: 20, alignItems: 'center' },
  sessionStatsText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
});
