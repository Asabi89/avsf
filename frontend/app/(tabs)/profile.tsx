import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  Image,
  Modal,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

const APP_URL = 'https://whisper-app-core.preview.emergentagent.com';
const { width, height } = Dimensions.get('window');

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const viewShotRef = useRef<any>(null);

  const shareLink = `${APP_URL}/send/${user?.unique_link}`;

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
      // Capture the story image
      if (viewShotRef.current) {
        const uri = await viewShotRef.current.capture();
        
        // Share the image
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

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/auth');
          },
        },
      ]
    );
  };

  return (
    <LinearGradient
      colors={['#F72585', '#E63990', '#FF7A18']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      <View style={styles.linkContainer}>
        <View style={styles.linkCard}>
          <View style={styles.linkHeader}>
            <Ionicons name="link" size={24} color="#F72585" />
            <Text style={styles.linkTitle}>Votre lien unique</Text>
          </View>
          <Text style={styles.linkText} numberOfLines={1}>
            {shareLink}
          </Text>
          <Text style={styles.linkDescription}>
            Partagez ce lien pour recevoir des messages anonymes
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleCopyLink}>
              <Ionicons
                name={copied ? 'checkmark' : 'copy-outline'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.buttonText}>
                {copied ? 'Copié !' : 'Copier'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.shareButton]}
              onPress={() => setShowShareModal(true)}
            >
              <Ionicons name="share-social-outline" size={20} color="#F72585" />
              <Text style={[styles.buttonText, styles.shareButtonText]}>
                Partager
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>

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
                  Image optimisée pour Instagram/Facebook stories
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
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
              {/* Logo */}
              <Image
                source={require('../../assets/logo.jpg')}
                style={styles.storyLogo}
                resizeMode="contain"
              />

              {/* Main Text */}
              <View style={styles.storyTextContainer}>
                <Text style={styles.storyMainText}>
                  Dis-moi tes pensées
                </Text>
                <Text style={styles.storyMainText}>
                  ou tes secrets
                </Text>
              </View>

              {/* Arrow pointing down */}
              <View style={styles.arrowContainer}>
                <Ionicons name="arrow-down" size={48} color="#FFFFFF" />
                <Text style={styles.arrowText}>Clique sur le lien ↓</Text>
              </View>

              {/* Footer */}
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
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 32,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  linkContainer: {
    padding: 24,
  },
  linkCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  linkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  linkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginLeft: 12,
  },
  linkText: {
    fontSize: 14,
    color: '#666666',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  linkDescription: {
    fontSize: 14,
    color: '#888888',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F72585',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  shareButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F72585',
  },
  shareButtonText: {
    color: '#F72585',
  },
  footer: {
    padding: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
  },
  logoutText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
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
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  arrowContainer: {
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 16,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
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
