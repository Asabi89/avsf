import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

const APP_URL = 'https://whisper-app-core.preview.emergentagent.com';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [sharing, setSharing] = useState(false);
  const viewShotRef = useRef<any>(null);

  const shareLink = `${APP_URL}/send/${user?.unique_link}`;

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    
    try {
      if (viewShotRef.current) {
        const uri = await viewShotRef.current.capture();
        
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri, {
            mimeType: 'image/png',
            dialogTitle: `Partager - ${shareLink}`,
            UTI: 'public.png',
          });
        } else {
          Alert.alert('Erreur', 'Partage non disponible sur cet appareil');
        }
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Erreur', 'Impossible de partager');
    } finally {
      setSharing(false);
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

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            disabled={sharing}
          >
            {sharing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="share-social" size={20} color="#FFFFFF" />
                <Text style={styles.shareButtonText}>Partager</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>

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
                <Text style={styles.arrowText}>Clique sur le lien ↓</Text>
              </View>

              <View style={styles.storyLink}>
                <Text style={styles.storyLinkText}>{shareLink}</Text>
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
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F72585',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  storyLink: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  storyLinkText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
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
