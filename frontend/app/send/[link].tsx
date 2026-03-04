import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const { width } = Dimensions.get('window');

export default function SendMessageScreen() {
  const { link } = useLocalSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [messageSent, setMessageSent] = useState(false);

  const handleSend = async () => {
    if (loading || messageSent) return; // Prevent double submission

    if (!message.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un message');
      return;
    }

    if (message.length > 300) {
      Alert.alert('Erreur', 'Le message est trop long (max 300 caractères)');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/messages/send`, {
        content: message,
        recipient_link: link,
      });
      
      setMessageSent(true);
      setShowSuccess(true);
      setMessage('');
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Erreur lors de l\'envoi du message';
      Alert.alert('Erreur', errorMessage);
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    setShowSuccess(false);
    setMessageSent(false);
    setLoading(false);
    router.push('/auth');
  };

  const handleSendAnother = () => {
    setShowSuccess(false);
    setMessageSent(false);
    setLoading(false);
  };

  return (
    <LinearGradient
      colors={['#F72585', '#E63990', '#FF7A18']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Ionicons name="chatbubble-ellipses" size={64} color="#FFFFFF" />
            <Text style={styles.title}>Message Anonyme</Text>
            <Text style={styles.subtitle}>
              Envoyez un message anonyme à cette personne
            </Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textArea}
                placeholder="Écrivez votre message anonyme..."
                placeholderTextColor="rgba(26,26,26,0.5)"
                value={message}
                onChangeText={setMessage}
                multiline
                maxLength={300}
                numberOfLines={6}
                editable={!messageSent}
              />
              <Text style={styles.charCount}>{message.length}/300</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.sendButton,
                (loading || messageSent || !message.trim()) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={loading || messageSent || !message.trim()}
            >
              {messageSent ? (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={[styles.sendButtonText, { color: '#4CAF50' }]}>
                    Envoyé ✓
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="send" size={20} color="#F72585" />
                  <Text style={styles.sendButtonText}>
                    {loading ? 'Envoi...' : 'Envoyer'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoText}>
                Votre message restera 100% anonyme. Soyez respectueux !
              </Text>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <Modal
        visible={showSuccess}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
            </View>
            <Text style={styles.modalTitle}>Message Envoyé ! 🎉</Text>
            <Text style={styles.modalText}>
              Votre message anonyme a été envoyé avec succès.
            </Text>
            
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleCreateAccount}
            >
              <Ionicons name="person-add" size={20} color="#FFFFFF" />
              <Text style={styles.modalButtonPrimaryText}>Créer mon compte</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={handleSendAnother}
            >
              <Text style={styles.modalButtonSecondaryText}>Envoyer un autre message</Text>
            </TouchableOpacity>

            <Text style={styles.modalSubtext}>
              Créez votre compte pour recevoir vos propres messages anonymes !
            </Text>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  inputWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  textArea: {
    fontSize: 16,
    color: '#1A1A1A',
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'right',
    marginTop: 8,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 56,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    color: '#F72585',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  successIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  modalText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  modalButtonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F72585',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    gap: 8,
    marginBottom: 12,
  },
  modalButtonPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalButtonSecondary: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonSecondaryText: {
    color: '#F72585',
    fontSize: 16,
    fontWeight: '600',
  },
  modalSubtext: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
    marginTop: 16,
  },
});
