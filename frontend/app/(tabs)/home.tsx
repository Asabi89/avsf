import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

interface Message {
  id: string;
  content: string;
  created_at: string;
  is_blocked: boolean;
  report_count: number;
}

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const APP_URL = 'https://whisper-app-core.preview.emergentagent.com';

export default function HomeScreen() {
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const viewShotRef = useRef<any>(null);

  const shareLink = `${APP_URL}/send/${user?.unique_link}`;

  useEffect(() => {
    if (token) {
      fetchMessages();
    }
  }, [token]);

  const fetchMessages = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(`${API_URL}/api/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(response.data);
    } catch (error: any) {
      console.error('Error fetching messages:', error);
      if (error.response?.status === 401) {
        Alert.alert('Session expirée', 'Veuillez vous reconnecter');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMessages();
  };

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareText = async () => {
    try {
      await Share.share({
        message: `Envoie-moi un message anonyme ! 🎭\n\n${shareLink}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleShareStory = async () => {
    try {
      if (viewShotRef.current) {
        const uri = await viewShotRef.current.capture();
        
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri, {
            mimeType: 'image/png',
            dialogTitle: 'Partager en story',
          });
        }
      }
    } catch (error) {
      console.error('Error sharing story:', error);
      Alert.alert('Erreur', 'Impossible de partager en story');
    }
  };

  const handleDelete = async (messageId: string) => {
    Alert.alert(
      'Supprimer le message',
      'Êtes-vous sûr de vouloir supprimer ce message ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/api/messages/${messageId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              setMessages(messages.filter((m) => m.id !== messageId));
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer le message');
            }
          },
        },
      ]
    );
  };

  const handleReport = async (messageId: string) => {
    Alert.alert(
      'Signaler le message',
      'Voulez-vous signaler ce message comme inapproprié ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Signaler',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.post(
                `${API_URL}/api/messages/${messageId}/report`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );
              Alert.alert('Succès', 'Message signalé avec succès');
              fetchMessages();
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de signaler le message');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;
    return date.toLocaleDateString('fr-FR');
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={styles.messageCard}>
      <Text style={styles.messageText}>{item.content}</Text>
      <View style={styles.messageFooter}>
        <Text style={styles.messageDate}>{formatDate(item.created_at)}</Text>
        <View style={styles.messageActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleReport(item.id)}
          >
            <Ionicons name="flag-outline" size={20} color="#FF6B6B" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <LinearGradient
        colors={['#F72585', '#E63990', '#FF7A18']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#F72585', '#E63990', '#FF7A18']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Messages reçus</Text>
            <Text style={styles.headerSubtitle}>{messages.length} messages</Text>
          </View>
        </View>
        
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleCopyLink}
          >
            <Ionicons
              name={copied ? 'checkmark' : 'copy-outline'}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.headerButtonText}>
              {copied ? 'Copié!' : 'Copier'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowShareModal(true)}
          >
            <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
            <Text style={styles.headerButtonText}>Partager</Text>
          </TouchableOpacity>
        </View>
      </View>

      {messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="mail-open-outline" size={64} color="rgba(255,255,255,0.5)" />
          <Text style={styles.emptyText}>Aucun message pour le moment</Text>
          <Text style={styles.emptySubtext}>
            Partagez votre lien pour recevoir des messages anonymes
          </Text>
          <TouchableOpacity
            style={styles.emptyShareButton}
            onPress={() => setShowShareModal(true)}
          >
            <Ionicons name="share-social" size={20} color="#F72585" />
            <Text style={styles.emptyShareButtonText}>Partager mon lien</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#FFFFFF"
            />
          }
        />
      )}

      {/* Share Modal */}
      <Modal
        visible={showShareModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShareModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Partager votre lien</Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}>
                <Ionicons name="close" size={24} color="#666666" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.shareOption}
              onPress={() => {
                setShowShareModal(false);
                handleShareText();
              }}
            >
              <View style={styles.shareOptionIcon}>
                <Ionicons name="share-social" size={24} color="#F72585" />
              </View>
              <View style={styles.shareOptionText}>
                <Text style={styles.shareOptionTitle}>Partager le lien</Text>
                <Text style={styles.shareOptionSubtitle}>
                  Partagez via messages, email, etc.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shareOption}
              onPress={() => {
                setShowShareModal(false);
                handleShareStory();
              }}
            >
              <View style={styles.shareOptionIcon}>
                <Ionicons name="images" size={24} color="#FF7A18" />
              </View>
              <View style={styles.shareOptionText}>
                <Text style={styles.shareOptionTitle}>Partager en story</Text>
                <Text style={styles.shareOptionSubtitle}>
                  Image + lien pour Instagram/Facebook stories
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>

            <View style={styles.linkPreview}>
              <Text style={styles.linkPreviewLabel}>Votre lien:</Text>
              <Text style={styles.linkPreviewText} numberOfLines={1}>
                {shareLink}
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Hidden Story Image Generator */}
      <View style={styles.hiddenContainer}>
        <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }}>
          <LinearGradient
            colors={['#F72585', '#E63990', '#FF7A18']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.storyContainer}
          >
            <View style={styles.storyContent}>
              <Image
                source={require('../../assets/logo.jpg')}
                style={styles.storyLogo}
                resizeMode="contain"
              />

              <View style={styles.storyTextContainer}>
                <Text style={styles.storyMainText}>
                  Dis-moi tes pensées
                </Text>
                <Text style={styles.storyMainText}>
                  ou tes secrets
                </Text>
              </View>

              <View style={styles.arrowContainer}>
                <Ionicons name="arrow-down" size={48} color="#FFFFFF" />
                <Text style={styles.arrowText}>Clique sur le lien ↓</Text>
              </View>

              <View style={styles.storyFooter}>
                <Text style={styles.storyFooterText}>100% Anonyme</Text>
                <View style={styles.storyFooterDivider} />
                <Text style={styles.storyFooterText}>AvousSansFiltre</Text>
              </View>
            </View>
          </LinearGradient>
        </ViewShot>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerTop: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  headerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  messageCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  messageText: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 24,
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  messageDate: {
    fontSize: 12,
    color: '#888888',
  },
  messageActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 8,
  },
  emptyShareButtonText: {
    color: '#F72585',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    marginBottom: 12,
  },
  shareOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  shareOptionText: {
    flex: 1,
  },
  shareOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  shareOptionSubtitle: {
    fontSize: 12,
    color: '#888888',
  },
  linkPreview: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
  },
  linkPreviewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
    marginBottom: 8,
  },
  linkPreviewText: {
    fontSize: 14,
    color: '#1A1A1A',
  },
  hiddenContainer: {
    position: 'absolute',
    left: -10000,
    top: -10000,
  },
  storyContainer: {
    width: 1080,
    height: 1920,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 120,
    paddingHorizontal: 60,
  },
  storyLogo: {
    width: 400,
    height: 400,
  },
  storyTextContainer: {
    alignItems: 'center',
  },
  storyMainText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  arrowContainer: {
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 16,
  },
  storyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  storyFooterText: {
    fontSize: 36,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  storyFooterDivider: {
    width: 4,
    height: 36,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
});
