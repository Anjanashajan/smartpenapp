import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FileText, Trash2, CreditCard as Edit3, Calendar, Eye } from 'lucide-react-native';

interface SavedDocument {
  id: number;
  title: string;
  content: string;
  createdAt: number;
  editedAt?: number;
  wordCount?: number;
  charCount?: number;
}

export default function SavedTab() {
  const [documents, setDocuments] = useState<SavedDocument[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const saved = await AsyncStorage.getItem('savedDocuments');
      if (saved) {
        setDocuments(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
  };

  const deleteDocument = async (id: number) => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to delete this document? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedDocs = documents.filter(doc => doc.id !== id);
              setDocuments(updatedDocs);
              await AsyncStorage.setItem('savedDocuments', JSON.stringify(updatedDocs));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete document.');
            }
          },
        },
      ]
    );
  };

  const viewDocument = (doc: SavedDocument) => {
    Alert.alert(
      doc.title,
      doc.content.length > 200 ? doc.content.substring(0, 200) + '...' : doc.content,
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Edit',
          onPress: () => editDocument(doc),
        },
      ],
      { cancelable: true }
    );
  };

  const editDocument = async (doc: SavedDocument) => {
    try {
      await AsyncStorage.setItem('lastRecognizedText', doc.content);
      Alert.alert(
        'Document Loaded',
        'The document has been loaded into the editor. Switch to the Edit tab to continue editing.'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to load document for editing.');
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPreviewText = (content: string) => {
    return content.length > 100 ? content.substring(0, 100) + '...' : content;
  };

  const renderDocument = ({ item }: { item: SavedDocument }) => (
    <TouchableOpacity style={styles.documentCard} onPress={() => viewDocument(item)}>
      <View style={styles.documentHeader}>
        <View style={styles.documentIcon}>
          <FileText size={24} color="#3B82F6" />
        </View>
        <View style={styles.documentInfo}>
          <Text style={styles.documentTitle}>{item.title}</Text>
          <View style={styles.documentMeta}>
            <Calendar size={14} color="#6B7280" />
            <Text style={styles.documentDate}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
        </View>
        <View style={styles.documentActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => editDocument(item)}
          >
            <Edit3 size={18} color="#3B82F6" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => deleteDocument(item.id)}
          >
            <Trash2 size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.documentPreview}>
        <Text style={styles.previewText}>{getPreviewText(item.content)}</Text>
      </View>

      <View style={styles.documentStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{item.wordCount || 0}</Text>
          <Text style={styles.statLabel}>words</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{item.charCount || 0}</Text>
          <Text style={styles.statLabel}>characters</Text>
        </View>
        <View style={styles.statItem}>
          <Eye size={16} color="#6B7280" />
          <Text style={styles.statLabel}>Tap to view</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <FileText size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>No Saved Documents</Text>
      <Text style={styles.emptySubtitle}>
        Documents you save from writing or editing will appear here.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Documents</Text>
        <Text style={styles.subtitle}>
          {documents.length} {documents.length === 1 ? 'document' : 'documents'}
        </Text>
      </View>

      <FlatList
        data={documents}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3B82F6']}
            tintColor="#3B82F6"
          />
        }
        ListEmptyComponent={EmptyState}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  listContent: {
    padding: 20,
  },
  documentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  documentIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#EBF4FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  documentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  documentDate: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  documentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    backgroundColor: '#F9FAFB',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentPreview: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  previewText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#374151',
  },
  documentStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});