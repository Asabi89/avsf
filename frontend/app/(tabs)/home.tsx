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
  Image,
  Share,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import ViewShot from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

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
  const [sharing, setSharing] = useState(false);
  const [sharingMessageId, setSharingMessageId] = useState<string | null>(null);
  const [currentShareMessage, setCurrentShareMessage] = useState<Message | null>(null);
  const viewShotRef = useRef<any>(null);
  const messageViewShotRef = useRef<any>(null);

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

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (viewShotRef.current) {
        const uri = await viewShotRef.current.capture();
        
        if (Platform.OS === 'android') {
          const asset = await MediaLibrary.createAssetAsync(uri);
          await MediaLibrary.createAlbumAsync('AvousSansFiltre', asset, false);
          
          await Share.share({
            message: `Envoie-moi un message anonyme ! 🎭\n\n${shareLink}`,
            title: 'AvousSansFiltre',
          });
          
          Alert.alert(
            'Image sauvegardée!',
            `L'image a été sauvegardée dans votre galerie. Partagez-la en story avec le lien copié:\n\n${shareLink}`,
            [{ text: 'OK' }]
          );
        } else {
          const fileUri = `${FileSystem.cacheDirectory}story.png`;
          await FileSystem.copyAsync({ from: uri, to: fileUri });
          
          await Share.share({
            message: `Envoie-moi un message anonyme ! 🎭\n\n${shareLink}`,
            url: fileUri,
            title: 'AvousSansFiltre',
          });
        }
      }
    } catch (error: any) {
      console.error('Error sharing:', error);
      if (error.message?.includes('permission')) {
        Alert.alert(
          'Permission requise',
          'Autorisez l\'accès à la galerie pour sauvegarder l\'image.'
        );
      } else {
        Alert.alert('Erreur', 'Impossible de partager');
      }
    } finally {
      setSharing(false);
    }
  };

  const handleShareMessage = async (message: Message) => {
    if (sharingMessageId) return;
    setSharingMessageId(message.id);
    setCurrentShareMessage(message);
    
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      // Attendre un peu pour que le ViewShot soit prêt
      setTimeout(async () => {
        if (messageViewShotRef.current) {
          const uri = await messageViewShotRef.current.capture();
          
          if (Platform.OS === 'android') {
            const asset = await MediaLibrary.createAssetAsync(uri);
            await MediaLibrary.createAlbumAsync('AvousSansFiltre', asset, false);
            
            await Share.share({
              message: `Regarde ce message anonyme que j'ai reçu ! 😮\n\nEnvoie-moi aussi un message: ${shareLink}`,
              title: 'Message Anonyme',
            });
            
            Alert.alert('Partagé!', 'L\'image a été sauvegardée et partagée!');
          } else {
            const fileUri = `${FileSystem.cacheDirectory}message_${message.id}.png`;
            await FileSystem.copyAsync({ from: uri, to: fileUri });
            
            await Share.share({
              message: `Regarde ce message anonyme que j'ai reçu ! 😮\n\nEnvoie-moi aussi un message: ${shareLink}`,
              url: fileUri,
              title: 'Message Anonyme',
            });
          }
        }
        setSharingMessageId(null);
        setCurrentShareMessage(null);
      }, 100);
    } catch (error) {
      console.error('Error sharing message:', error);
      Alert.alert('Erreur', 'Impossible de partager le message');
      setSharingMessageId(null);
      setCurrentShareMessage(null);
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
            onPress={() => handleShareMessage(item)}
            disabled={sharingMessageId === item.id}
          >
            {sharingMessageId === item.id ? (
              <ActivityIndicator size="small" color="#4CAF50" />
            ) : (
              <Ionicons name="share-social" size={20} color="#4CAF50" />
            )}
          </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Messages reçus</Text>
        <Text style={styles.headerSubtitle}>{messages.length} messages</Text>
      </View>

      {messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="mail-open-outline" size={64} color="rgba(255,255,255,0.5)" />
          <Text style={styles.emptyText}>Aucun message pour le moment</Text>
          <Text style={styles.emptySubtext}>
            Partagez votre lien pour recevoir des messages anonymes
          </Text>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            disabled={sharing}
          >
            {sharing ? (
              <ActivityIndicator size="small" color="#F72585" />
            ) : (
              <>
                <Ionicons name="share-social" size={20} color="#F72585" />
                <Text style={styles.shareButtonText}>Partager mon lien</Text>
              </>
            )}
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
                <Text style={styles.storyMainText}>Dis-moi tes pensées</Text>
                <Text style={styles.storyMainText}>ou tes secrets</Text>
              </View>

              <View style={styles.arrowContainer}>
                <Ionicons name="arrow-down" size={48} color="#FFFFFF" />
                <Text style={styles.arrowText}>Swipe up pour le lien ↑</Text>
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

      {/* Hidden Message Share Image Generator */}
      {currentShareMessage && (
        <View style={styles.hiddenContainer}>
          <ViewShot ref={messageViewShotRef} options={{ format: 'png', quality: 1.0 }}>
            <LinearGradient
              colors={['#F72585', '#E63990', '#FF7A18']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.messageShareContainer}
            >
              <View style={styles.messageShareContent}>
                <Image
                  source={require('../../assets/logo.jpg')}
                  style={styles.messageShareLogo}
                  resizeMode="contain"
                />

                <Text style={styles.messageShareTitle}>Message Anonyme Reçu</Text>

                <View style={styles.messageShareBox}>
                  <Ionicons name="chatbubble-ellipses" size={40} color="#F72585" style={styles.messageIcon} />
                  <Text style={styles.messageShareText}>{currentShareMessage.content}</Text>
                  <Text style={styles.messageShareDate}>
                    {formatDate(currentShareMessage.created_at)}
                  </Text>
                </View>

                <View style={styles.messageShareCTA}>
                  <Text style={styles.messageShareCTAText}>Envoie-moi ton message anonyme !</Text>
                  <Ionicons name="arrow-down" size={32} color="#FFFFFF" />
                </View>

                <View style={styles.messageShareFooter}>
                  <Text style={styles.messageShareFooterText}>AvousSansFiltre</Text>
                  <Text style={styles.messageShareFooterSubtext}>100% Anonyme</Text>
                </View>
              </View>
            </LinearGradient>
          </ViewShot>
        </View>
      )}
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
    paddingBottom: 24,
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
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 8,
    minWidth: 180,
  },
  shareButtonText: {
    color: '#F72585',
    fontSize: 16,
    fontWeight: 'bold',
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
    marginTop: 80,
  },
  storyMainText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  arrowContainer: {
    alignItems: 'center',
    marginTop: 120,
  },
  arrowText: {
    fontSize: 42,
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
  messageShareContainer: {
    width: 1080,
    height: 1920,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageShareContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 80,
  },
  messageShareLogo: {
    width: 250,
    height: 250,
  },
  messageShareTitle: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 40,
  },
  messageShareBox: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 30,
    padding: 60,
    width: '90%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  messageIcon: {
    marginBottom: 30,
  },
  messageShareText: {
    fontSize: 48,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 64,
    fontWeight: '600',
  },
  messageShareDate: {
    fontSize: 32,
    color: '#888888',
    marginTop: 30,
  },
  messageShareCTA: {
    alignItems: 'center',
    marginTop: 60,
  },
  messageShareCTAText: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  messageShareFooter: {
    alignItems: 'center',
  },
  messageShareFooterText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  messageShareFooterSubtext: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 10,
  },
});
