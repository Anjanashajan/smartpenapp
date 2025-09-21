import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Save, Type, Copy, Share, RotateCcw } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';

export default function EditorTab() {
  const [editingText, setEditingText] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    loadLastSession();
  }, []);

  useEffect(() => {
    const words = editingText.trim() ? editingText.trim().split(/\s+/).length : 0;
    setWordCount(words);
    setCharCount(editingText.length);
    setHasUnsavedChanges(editingText !== originalText);
  }, [editingText, originalText]);

  const loadLastSession = async () => {
    try {
      const lastText = await AsyncStorage.getItem('lastRecognizedText');
      if (lastText) {
        setEditingText(lastText);
        setOriginalText(lastText);
      }
    } catch (error) {
      console.error('Error loading last session:', error);
    }
  };

  const saveDocument = async () => {
    if (!editingText.trim()) {
      Alert.alert('Empty Document', 'Please add some content before saving.');
      return;
    }

    Alert.prompt(
      'Save Document',
      'Enter a title for your document:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async (title) => {
            try {
              const timestamp = Date.now();
              const document = {
                id: timestamp,
                title: title || `Document ${new Date().toLocaleDateString()}`,
                content: editingText,
                createdAt: timestamp,
                editedAt: timestamp,
                wordCount,
                charCount,
              };

              const existingDocs = await AsyncStorage.getItem('savedDocuments');
              const documents = existingDocs ? JSON.parse(existingDocs) : [];
              documents.unshift(document);

              await AsyncStorage.setItem('savedDocuments', JSON.stringify(documents));
              await AsyncStorage.setItem('lastRecognizedText', editingText);
              
              setOriginalText(editingText);
              setHasUnsavedChanges(false);
              Alert.alert('Success', 'Document saved successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to save document.');
            }
          },
        },
      ],
      'plain-text',
      `Document ${new Date().toLocaleDateString()}`
    );
  };

  const copyToClipboard = async () => {
    if (!editingText.trim()) {
      Alert.alert('Nothing to Copy', 'The editor is empty.');
      return;
    }

    await Clipboard.setStringAsync(editingText);
    Alert.alert('Copied!', 'Text copied to clipboard.');
  };

  const resetDocument = () => {
    if (!hasUnsavedChanges) {
      setEditingText('');
      setOriginalText('');
      return;
    }

    Alert.alert(
      'Unsaved Changes',
      'You have unsaved changes. What would you like to do?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setEditingText(originalText);
            setHasUnsavedChanges(false);
          },
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            setEditingText('');
            setOriginalText('');
            setHasUnsavedChanges(false);
          },
        },
      ]
    );
  };

  const shareDocument = () => {
    if (!editingText.trim()) {
      Alert.alert('Nothing to Share', 'The editor is empty.');
      return;
    }
    
    // In a real app, you'd integrate with React Native Share
    Alert.alert('Share Feature', 'Sharing functionality would be implemented here.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Text Editor</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statsText}>{wordCount} words</Text>
            <Text style={styles.statsSeparator}>•</Text>
            <Text style={styles.statsText}>{charCount} characters</Text>
            {hasUnsavedChanges && (
              <>
                <Text style={styles.statsSeparator}>•</Text>
                <Text style={styles.unsavedText}>Unsaved</Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionIconButton} onPress={resetDocument}>
            <RotateCcw size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIconButton} onPress={copyToClipboard}>
            <Copy size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={saveDocument}>
            <Save size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.editorContainer}>
        <ScrollView style={styles.editorWrapper}>
          <TextInput
            style={styles.textEditor}
            multiline
            placeholder="Start typing your text here... You can edit recognized text or create something new."
            placeholderTextColor="#9CA3AF"
            value={editingText}
            onChangeText={setEditingText}
            textAlignVertical="top"
            autoCapitalize="sentences"
            autoCorrect={true}
            spellCheck={true}
          />
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolbarButton} onPress={() => setEditingText('')}>
          <Type size={20} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Clear</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarButton} onPress={copyToClipboard}>
          <Copy size={20} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Copy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolbarButton} onPress={shareDocument}>
          <Share size={20} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.toolbarButton, styles.primaryToolbarButton]} 
          onPress={saveDocument}
        >
          <Save size={20} color="#FFFFFF" />
          <Text style={[styles.toolbarButtonText, styles.primaryToolbarButtonText]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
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
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  statsSeparator: {
    fontSize: 14,
    color: '#D1D5DB',
    marginHorizontal: 8,
  },
  unsavedText: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionIconButton: {
    backgroundColor: '#F3F4F6',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  editorContainer: {
    flex: 1,
    margin: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  editorWrapper: {
    flex: 1,
  },
  textEditor: {
    flex: 1,
    padding: 20,
    fontSize: 18,
    lineHeight: 28,
    color: '#111827',
    textAlignVertical: 'top',
    minHeight: 400,
  },
  toolbar: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 32,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },
  toolbarButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    gap: 4,
  },
  toolbarButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  primaryToolbarButton: {
    backgroundColor: '#3B82F6',
  },
  primaryToolbarButtonText: {
    color: '#FFFFFF',
  },
});