import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert, ActivityIndicator,
  Image, Platform, Linking
} from 'react-native';
import { createClient } from '@supabase/supabase-js';
import * as ImagePicker from 'expo-image-picker';

// =====================================
// 1. CONNEXION SUPABASE
// =====================================

const SUPABASE_URL = 'https://djaupzuzfawglcbrudmk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ETp47Re4y3v1IeFTcLRV5w_sa7z5cNc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const COLORS = {
  beige: '#F5EBDD',
  brown: '#68452F',
  dark: '#392719',
  white: '#FFFFFF',
  light: '#E9D9C5',
  muted: '#8A7868',
  red: '#A33B2F',
};

const money = n => `${Number(n).toLocaleString('fr-FR')} FCFA`;
const categories = ['Tout', 'Vêtements', 'Accessoires'];

// =====================================
// 2. APPLICATION
// =====================================

export default function App() {
  const [page, setPage] = useState('Accueil');

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tout');

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [isSignup, setIsSignup] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountRole, setAccountRole] = useState('client');

  const [authStatus, setAuthStatus] = useState('');
  const [notice, setNotice] = useState('');

  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productCategory, setProductCategory] = useState('Vêtements');
  const [productImage, setProductImage] = useState(null);
  const [productStatus, setProductStatus] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { from: 'RAS MARKET', text: 'Bienvenue sur RAS MARKET ! 👋' },
  ]);

  const user = session?.user;

  const userRole =
    user?.app_metadata?.role === 'admin'
      ? 'admin'
      : user?.user_metadata?.role === 'seller'
        ? 'seller'
        : 'client';

  // =====================================
  // 3. NOTIFICATIONS
  // =====================================

  function showNotice(title, messageText) {
    setNotice(`${title} : ${messageText}`);

    if (Platform.OS !== 'web') {
      Alert.alert(title, messageText);
    }
  }

  // =====================================
  // 4. INITIALISATION
  // =====================================

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (mounted) setSession(data.session);
      } catch (error) {
        if (mounted) {
          setNotice('Erreur de session : ' + error.message);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initialize();
    loadProducts();

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, currentSession) => {
        if (mounted) setSession(currentSession);
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // =====================================
  // 5. CHARGEMENT DES ARTICLES
  // =====================================

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.log('Erreur articles :', error.message);
      setNotice('Chargement impossible : ' + error.message);
      return;
    }

    const formatted = (data || [])
      .filter(p => ['Vêtements', 'Accessoires'].includes(p.category))
      .map(p => ({
        ...p,
        id: String(p.id),
        price: Number(p.price),
        image_url: p.image_url || null,
        emoji: p.category === 'Accessoires' ? '👜' : '👕',
      }));

    setProducts(formatted);
  }

  // =====================================
  // 6. INSCRIPTION
  // =====================================

  async function signUp() {
    setAuthStatus('');
    setNotice('');

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      password.length < 6
    ) {
      setAuthStatus(
        'Remplis tous les champs. Le mot de passe doit contenir au moins 6 caractères.'
      );
      return;
    }

    setLoading(true);
    setAuthStatus('Création de ton compte en cours...');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            role: accountRole,
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        setSession(data.session);
        setAuthStatus('Ton compte a été créé avec succès !');
        setPassword('');
        setPage('Accueil');
      } else {
        setAuthStatus(
          'Inscription enregistrée ! Vérifie ta boîte e-mail pour confirmer ton compte.'
        );
        setIsSignup(false);
      }
    } catch (error) {
      setAuthStatus('Erreur d’inscription : ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  // =====================================
  // 7. CONNEXION
  // =====================================

  async function signIn() {
    setAuthStatus('');
    setNotice('');

    if (!email.trim() || !password) {
      setAuthStatus('Entre ton adresse e-mail et ton mot de passe.');
      return;
    }

    setLoading(true);
    setAuthStatus('Connexion en cours...');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      setSession(data.session);
      setPassword('');
      setAuthStatus('Connexion réussie !');
      setPage('Accueil');
    } catch (error) {
      setAuthStatus('Connexion impossible : ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  // =====================================
  // 8. DÉCONNEXION
  // =====================================

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      showNotice('Erreur', error.message);
      return;
    }

    setSession(null);
    setPage('Accueil');
    setAuthStatus('');
    showNotice('Déconnexion', 'Tu es déconnecté.');
  }

  // =====================================
  // 9. SÉLECTION DE PHOTO
  // =====================================

  async function chooseProductImage() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showNotice(
          'Autorisation nécessaire',
          'Autorise RAS MARKET à accéder à tes photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setProductImage(result.assets[0]);
        setProductStatus('Photo sélectionnée.');
      }
    } catch (error) {
      setProductStatus('Erreur photo : ' + error.message);
    }
  }

  // =====================================
  // 10. ENVOI DE PHOTO VERS SUPABASE
  // =====================================

  async function uploadProductImage() {
    if (!productImage || !user) {
      throw new Error('Photo ou utilisateur manquant.');
    }

    const asset = productImage;

    const extension = (
      asset.fileName || asset.uri.split('.').pop() || 'jpg'
    )
      .split('.')
      .pop()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'jpg';

    const filePath = `${user.id}/${Date.now()}.${extension}`;

    let fileBody;

    if (asset.file) {
      fileBody = asset.file;
    } else {
      const response = await fetch(asset.uri);

      if (!response.ok) {
        throw new Error('Impossible de lire la photo.');
      }

      fileBody = await response.arrayBuffer();
    }

    const { error } = await supabase.storage
      .from('product-images')
      .upload(filePath, fileBody, {
        contentType: asset.mimeType || 'image/jpeg',
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error('Adresse de photo introuvable.');
    }

    return data.publicUrl;
  }

  // =====================================
  // 11. AJOUT OU MODIFICATION D'ARTICLE
  // =====================================

  async function addProduct() {
    if (!user) {
      setProductStatus('Connecte-toi pour ajouter un article.');
      setPage('Compte');
      return;
    }

    if (userRole !== 'seller' && userRole !== 'admin') {
      setProductStatus('Ton compte doit être autorisé comme vendeur.');
      return;
    }

    if (!productName.trim()) {
      setProductStatus('Entre le nom de ton article.');
      return;
    }

    const price = Number(productPrice);

    if (!productPrice || !Number.isFinite(price) || price <= 0) {
      setProductStatus('Entre un prix valide en FCFA.');
      return;
    }

    setUploading(true);
    setProductStatus('Enregistrement en cours...');

    try {
      let imageUrl = editingProduct?.image_url || null;

      if (productImage) {
        setProductStatus('Envoi de la photo...');
        imageUrl = await uploadProductImage();
      }

      const productData = {
        name: productName.trim(),
        price,
        category: productCategory,
        image_url: imageUrl,
      };

      let result;

      if (editingProduct) {
        result = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id)
          .eq('seller_id', user.id);
      } else {
        result = await supabase
          .from('products')
          .insert({
            ...productData,
            seller_id: user.id,
            description: '',
          });
      }

      if (result.error) throw result.error;

      const wasEditing = !!editingProduct;

      setProductName('');
      setProductPrice('');
      setProductImage(null);
      setEditingProduct(null);

      await loadProducts();

      setProductStatus(
        wasEditing
          ? 'Article modifié avec succès !'
          : 'Article ajouté avec succès à RAS MARKET !'
      );
    } catch (error) {
      setProductStatus('Erreur : ' + error.message);
    } finally {
      setUploading(false);
    }
  }

  function startEditing(product) {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(String(product.price));
    setProductCategory(product.category);
    setProductImage(null);
    setProductStatus('Modification de ton article.');
    setPage('Vendeur');
  }

  function cancelEditing() {
    setEditingProduct(null);
    setProductName('');
    setProductPrice('');
    setProductImage(null);
    setProductStatus('');
  }

  // =====================================
  // 12. PANIER ET COMMANDE WHATSAPP
  // =====================================

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  function addToCart(product) {
    const found = cart.find(item => item.id === product.id);

    if (found) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, qty: item.qty + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }

    showNotice('Panier', `${product.name} a été ajouté.`);
  }

  function removeFromCart(id) {
    setCart(cart.filter(item => item.id !== id));
  }

  async function openWhatsAppOrder() {
    if (cart.length === 0) {
      showNotice('Panier vide', 'Ajoute d’abord un article.');
      return;
    }

    const orderDetails = cart.map(item =>
      `- ${item.name} | Quantité : ${item.qty} | Prix : ${money(item.price * item.qty)}`
    ).join('\n');

    const whatsappMessage =
      `Bonjour RAS MARKET ! 👋\n\n` +
      `Je souhaite commander les articles suivants :\n\n` +
      `${orderDetails}\n\n` +
      `TOTAL : ${money(total)}\n\n` +
      `Merci de confirmer ma commande.`;

    const whatsappURL =
      `https://wa.me/22789724360?text=${encodeURIComponent(whatsappMessage)}`;

    try {
      await Linking.openURL(whatsappURL);
    } catch (error) {
      showNotice(
        'Erreur WhatsApp',
        'Impossible d’ouvrir WhatsApp. Vérifie ton installation ou réessaie.'
      );
    }
  }

  // =====================================
  // 13. MESSAGERIE
  // =====================================

  function sendMessage() {
    if (!message.trim()) return;

    setMessages([
      ...messages,
      { from: 'Vous', text: message.trim() },
    ]);

    setMessage('');

    showNotice(
      'Messagerie',
      'Message de démonstration. La messagerie réelle devra être connectée à Supabase.'
    );
  }

  // =====================================
  // 14. EN-TÊTE
  // =====================================

  function Header() {
    return (
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>RAS MARKET</Text>
          <Text style={styles.tagline}>La boutique en ligne</Text>
        </View>

        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => setPage('Panier')}
        >
          <Text style={styles.cartText}>
            🛒 {cart.reduce((s, i) => s + i.qty, 0)}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // =====================================
  // 15. CARTE ARTICLE
  // =====================================

  function ProductCard({ item }) {
    return (
      <View style={styles.productCard}>
        <View style={styles.productImage}>
          {item.image_url ? (
            <Image
              source={{ uri: item.image_url }}
              style={styles.productPhoto}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ fontSize: 48 }}>
              {item.emoji || '👕'}
            </Text>
          )}
        </View>

        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{money(item.price)}</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => addToCart(item)}
        >
          <Text style={styles.addButtonText}>Ajouter au panier</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // =====================================
  // 16. ACCUEIL
  // =====================================

  function Home() {
    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.banner}>
          <Text style={styles.bannerSmall}>BIENVENUE CHEZ</Text>
          <Text style={styles.bannerTitle}>RAS MARKET</Text>

          <Text style={styles.bannerDescription}>
            Découvrez vos vêtements et accessoires préférés.
          </Text>

          <TouchableOpacity
            style={styles.bannerButton}
            onPress={() => setPage('Boutique')}
          >
            <Text style={styles.bannerButtonText}>
              Découvrir la boutique
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Nos catégories</Text>

        <ScrollView horizontal>
          {categories.map(c => (
            <TouchableOpacity
              key={c}
              style={[
                styles.category,
                category === c && styles.categoryActive,
              ]}
              onPress={() => {
                setCategory(c);
                setPage('Boutique');
              }}
            >
              <Text style={[
                styles.categoryText,
                category === c && { color: COLORS.white },
              ]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Articles populaires</Text>

        <View style={styles.productGrid}>
          {products.slice(0, 4).map(item => (
            <ProductCard key={item.id} item={item} />
          ))}
        </View>

        {products.length === 0 && (
          <Text style={styles.empty}>
            Les articles seront bientôt disponibles.
          </Text>
        )}
      </ScrollView>
    );
  }

  // =====================================
  // 17. BOUTIQUE
  // =====================================

  function Shop() {
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'Tout' || p.category === category)
    );

    return (
      <ScrollView>
        <Text style={styles.pageTitle}>Notre boutique</Text>

        <TextInput
          style={styles.field}
          placeholder="Rechercher un article..."
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView horizontal>
          {categories.map(c => (
            <TouchableOpacity
              key={c}
              style={[
                styles.category,
                category === c && styles.categoryActive,
              ]}
              onPress={() => setCategory(c)}
            >
              <Text style={[
                styles.categoryText,
                category === c && { color: COLORS.white },
              ]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.productGrid}>
          {filtered.map(item => (
            <ProductCard key={item.id} item={item} />
          ))}
        </View>

        {filtered.length === 0 && (
          <Text style={styles.empty}>Aucun article trouvé.</Text>
        )}
      </ScrollView>
    );
  }

  // =====================================
  // 18. PANIER ET COMMANDE WHATSAPP
  // =====================================

  function Cart() {
    return (
      <ScrollView>
        <Text style={styles.pageTitle}>Mon panier</Text>

        {cart.length === 0 ? (
          <Text style={styles.empty}>Ton panier est vide 🛒</Text>
        ) : (
          <>
            {cart.map(item => (
              <View key={item.id} style={styles.cartItem}>
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.cartPhoto}
                  />
                ) : (
                  <Text style={{ fontSize: 30 }}>
                    {item.emoji}
                  </Text>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.productPrice}>
                    {money(item.price)} × {item.qty}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => removeFromCart(item.id)}
                >
                  <Text style={styles.remove}>Retirer</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.totalBox}>
              <Text style={styles.totalText}>
                Total des articles : {money(total)}
              </Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>
                💬 Comment commander ?
              </Text>

              <Text style={styles.infoText}>
                Pour confirmer ta commande, contacte RAS MARKET
                directement sur WhatsApp. Ta liste d’articles,
                les quantités et le montant total seront ajoutés
                automatiquement au message.
              </Text>

              <Text style={styles.whatsappNumber}>
                +227 89 72 43 60
              </Text>

              <TouchableOpacity
                style={styles.whatsappButton}
                onPress={openWhatsAppOrder}
              >
                <Text style={styles.whatsappButtonText}>
                  🟢 Commander sur WhatsApp
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    );
  }

  // =====================================
  // 19. MESSAGERIE
  // =====================================

  function Messages() {
    return (
      <View style={{ flex: 1 }}>
        <Text style={styles.pageTitle}>Messagerie</Text>

        <Text style={styles.mutedText}>
          Discute avec les vendeurs sur RAS MARKET.
        </Text>

        <ScrollView style={styles.messageArea}>
          {messages.map((m, i) => (
            <View
              key={i}
              style={[
                styles.messageBubble,
                m.from === 'Vous' && styles.myMessage,
              ]}
            >
              <Text style={styles.messageSender}>{m.from}</Text>
              <Text>{m.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.messageInputRow}>
          <TextInput
            style={styles.messageInput}
            placeholder="Écrire un message..."
            value={message}
            onChangeText={setMessage}
          />

          <TouchableOpacity
            style={styles.sendButton}
            onPress={sendMessage}
          >
            <Text style={styles.payText}>Envoyer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // =====================================
  // 20. COMPTE CLIENT OU VENDEUR
  // =====================================

  function Account() {
    if (user) {
      return (
        <ScrollView>
          <Text style={styles.pageTitle}>Mon compte</Text>

          <View style={styles.accountCard}>
            <Text style={{ fontSize: 42 }}>👤</Text>

            <Text style={styles.productName}>
              {user.user_metadata?.full_name || 'Bienvenue'}
            </Text>

            <Text style={styles.mutedText}>{user.email}</Text>

            <Text style={styles.mutedText}>
              Téléphone : {user.user_metadata?.phone || 'Non renseigné'}
            </Text>

            <Text style={styles.mutedText}>
              Type de compte : {
                userRole === 'admin'
                  ? 'Administrateur'
                  : userRole === 'seller'
                    ? 'Vendeur'
                    : 'Client'
              }
            </Text>
          </View>

          <TouchableOpacity
            style={styles.mainButton}
            onPress={signOut}
          >
            <Text style={styles.mainButtonText}>Se déconnecter</Text>
          </TouchableOpacity>
        </ScrollView>
      );
    }

    return (
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.pageTitle}>Mon compte</Text>

        <View style={styles.accountCard}>
          <Text style={{ fontSize: 42 }}>👤</Text>
          <Text style={styles.productName}>Bienvenue sur RAS MARKET</Text>
          <Text style={styles.mutedText}>
            Crée ton compte ou connecte-toi.
          </Text>
        </View>

        {isSignup && (
          <>
            <TextInput
              style={styles.field}
              placeholder="Ton nom complet"
              value={fullName}
              onChangeText={setFullName}
            />

            <TextInput
              style={styles.field}
              placeholder="Ton numéro de téléphone"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.mutedText}>Type de compte</Text>

            <View style={styles.roleRow}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  accountRole === 'client' && styles.roleActive,
                ]}
                onPress={() => setAccountRole('client')}
              >
                <Text style={styles.roleText}>Client</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  accountRole === 'seller' && styles.roleActive,
                ]}
                onPress={() => setAccountRole('seller')}
              >
                <Text style={styles.roleText}>Vendeur</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <TextInput
          style={styles.field}
          placeholder="Adresse e-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.field}
          placeholder="Mot de passe (6 caractères minimum)"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.mainButton, loading && { opacity: 0.6 }]}
          onPress={isSignup ? signUp : signIn}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.mainButtonText}>
              {isSignup ? 'Créer mon compte' : 'Se connecter'}
            </Text>
          )}
        </TouchableOpacity>

        {authStatus !== '' && (
          <Text style={styles.statusText}>{authStatus}</Text>
        )}

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={() => {
            setIsSignup(!isSignup);
            setAuthStatus('');
          }}
        >
          <Text style={styles.outlineButtonText}>
            {isSignup
              ? 'J’ai déjà un compte : me connecter'
              : 'Créer un nouveau compte'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // =====================================
  // 21. ESPACE VENDEUR
  // =====================================

  function Seller() {
    if (!user) {
      return (
        <View>
          <Text style={styles.pageTitle}>Espace vendeur</Text>

          <Text style={styles.empty}>
            Connecte-toi à ton compte vendeur.
          </Text>

          <TouchableOpacity
            style={styles.mainButton}
            onPress={() => {
              setIsSignup(true);
              setAccountRole('seller');
              setAuthStatus('');
              setPage('Compte');
            }}
          >
            <Text style={styles.mainButtonText}>
              Créer un compte vendeur
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (userRole !== 'seller' && userRole !== 'admin') {
      return (
        <View>
          <Text style={styles.pageTitle}>Espace vendeur</Text>
          <Text style={styles.empty}>
            Ton compte n'est pas un compte vendeur.
          </Text>
        </View>
      );
    }

    const myProducts = products.filter(
      p => p.seller_id === user.id
    );

    return (
      <ScrollView>
        <Text style={styles.pageTitle}>Espace vendeur</Text>

        <View style={styles.accountCard}>
          <Text style={{ fontSize: 40 }}>🏪</Text>
          <Text style={styles.productName}>Vends sur RAS MARKET</Text>
          <Text style={styles.mutedText}>
            Ajoute et modifie tes vêtements et accessoires.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          {editingProduct ? 'Modifier un article' : 'Ajouter un article'}
        </Text>

        <TextInput
          style={styles.field}
          placeholder="Nom de l'article"
          value={productName}
          onChangeText={setProductName}
        />

        <TextInput
          style={styles.field}
          placeholder="Prix en FCFA"
          keyboardType="numeric"
          value={productPrice}
          onChangeText={setProductPrice}
        />

        <Text style={styles.mutedText}>Catégorie</Text>

        <View style={styles.roleRow}>
          {['Vêtements', 'Accessoires'].map(c => (
            <TouchableOpacity
              key={c}
              style={[
                styles.roleButton,
                productCategory === c && styles.roleActive,
              ]}
              onPress={() => setProductCategory(c)}
            >
              <Text style={styles.roleText}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Photo de l'article</Text>

        {productImage && (
          <Image
            source={{ uri: productImage.uri }}
            style={styles.selectedPhoto}
            resizeMode="cover"
          />
        )}

        {!productImage && editingProduct?.image_url && (
          <Image
            source={{ uri: editingProduct.image_url }}
            style={styles.selectedPhoto}
            resizeMode="cover"
          />
        )}

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={chooseProductImage}
        >
          <Text style={styles.outlineButtonText}>
            📷 Choisir ou changer la photo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.mainButton}
          onPress={addProduct}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.mainButtonText}>
              {editingProduct
                ? 'Enregistrer les modifications'
                : 'Ajouter l’article'}
            </Text>
          )}
        </TouchableOpacity>

        {editingProduct && (
          <TouchableOpacity
            style={styles.outlineButton}
            onPress={cancelEditing}
          >
            <Text style={styles.outlineButtonText}>
              Annuler la modification
            </Text>
          </TouchableOpacity>
        )}

        {productStatus !== '' && (
          <Text style={styles.statusText}>{productStatus}</Text>
        )}

        <Text style={styles.sectionTitle}>Mes articles</Text>

        {myProducts.map(item => (
          <View key={item.id} style={styles.cartItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productPrice}>
                {money(item.price)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => startEditing(item)}
            >
              <Text style={styles.payText}>Modifier</Text>
            </TouchableOpacity>
          </View>
        ))}

        {myProducts.length === 0 && (
          <Text style={styles.empty}>
            Tu n'as pas encore publié d'article.
          </Text>
        )}
      </ScrollView>
    );
  }

  // =====================================
  // 22. NAVIGATION
  // =====================================

  const pages = {
    Accueil: <Home />,
    Boutique: <Shop />,
    Panier: <Cart />,
    Messages: <Messages />,
    Compte: <Account />,
    Vendeur: <Seller />,
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator size="large" color={COLORS.brown} />
        <Text style={styles.mutedText}>
          Chargement de RAS MARKET...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Header />

      {notice !== '' && (
        <TouchableOpacity
          style={styles.notice}
          onPress={() => setNotice('')}
        >
          <Text style={styles.noticeText}>{notice}</Text>
          <Text style={styles.noticeClose}>✕</Text>
        </TouchableOpacity>
      )}

      <View style={styles.content}>
        {pages[page] || <Home />}
      </View>

      <View style={styles.navigation}>
        {[
          ['Accueil', '🏠'],
          ['Boutique', '🛍️'],
          ['Panier', '🛒'],
          ['Messages', '💬'],
          ['Compte', '👤'],
          ['Vendeur', '🏪'],
        ].map(([name, emoji]) => (
          <TouchableOpacity
            key={name}
            style={styles.navItem}
            onPress={() => setPage(name)}
          >
            <Text style={{ fontSize: 19 }}>{emoji}</Text>
            <Text style={[
              styles.navText,
              page === name && styles.navActive,
            ]}>
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// =====================================
// 23. STYLES
// =====================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.beige,
    paddingTop: 25,
  },

  header: {
    backgroundColor: COLORS.brown,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logo: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 1,
  },

  tagline: {
    color: COLORS.light,
    fontSize: 11,
  },

  cartButton: {
    backgroundColor: COLORS.light,
    padding: 10,
    borderRadius: 12,
  },

  cartText: {
    color: COLORS.dark,
    fontWeight: 'bold',
  },

  content: {
    flex: 1,
    padding: 14,
  },

  notice: {
    backgroundColor: COLORS.light,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  noticeText: {
    color: COLORS.dark,
    flex: 1,
  },

  noticeClose: {
    color: COLORS.brown,
    fontWeight: 'bold',
    padding: 5,
  },

  banner: {
    backgroundColor: COLORS.brown,
    padding: 25,
    borderRadius: 20,
    marginBottom: 20,
  },

  bannerSmall: {
    color: COLORS.light,
    fontSize: 12,
    letterSpacing: 2,
  },

  bannerTitle: {
    color: COLORS.white,
    fontSize: 34,
    fontWeight: '900',
    marginVertical: 8,
  },

  bannerDescription: {
    color: COLORS.white,
    fontSize: 14,
    marginBottom: 18,
  },

  bannerButton: {
    backgroundColor: COLORS.beige,
    padding: 12,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },

  bannerButtonText: {
    color: COLORS.brown,
    fontWeight: 'bold',
  },

  sectionTitle: {
    color: COLORS.dark,
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 12,
  },

  pageTitle: {
    color: COLORS.dark,
    fontSize: 25,
    fontWeight: '900',
    marginBottom: 15,
  },

  category: {
    backgroundColor: COLORS.light,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 12,
  },

  categoryActive: {
    backgroundColor: COLORS.brown,
  },

  categoryText: {
    color: COLORS.dark,
    fontWeight: '600',
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  productCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    padding: 10,
    borderRadius: 15,
    marginBottom: 12,
  },

  productImage: {
    backgroundColor: COLORS.beige,
    height: 105,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  productPhoto: {
    width: '100%',
    height: '100%',
  },

  selectedPhoto: {
    width: '100%',
    height: 190,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: COLORS.light,
  },

  cartPhoto: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },

  productName: {
    color: COLORS.dark,
    fontWeight: 'bold',
    marginTop: 8,
  },

  productPrice: {
    color: COLORS.brown,
    fontWeight: 'bold',
    marginTop: 5,
  },

  addButton: {
    backgroundColor: COLORS.brown,
    padding: 9,
    borderRadius: 9,
    marginTop: 10,
    alignItems: 'center',
  },

  addButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  },

  field: {
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    color: COLORS.dark,
  },

  empty: {
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 20,
    fontSize: 16,
  },

  cartItem: {
    backgroundColor: COLORS.white,
    padding: 13,
    borderRadius: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  remove: {
    color: COLORS.red,
    fontWeight: 'bold',
  },

  editButton: {
    backgroundColor: COLORS.brown,
    padding: 10,
    borderRadius: 8,
  },

  totalBox: {
    backgroundColor: COLORS.light,
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
  },

  totalText: {
    color: COLORS.dark,
    fontSize: 20,
    fontWeight: '900',
  },

  infoBox: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 14,
    marginTop: 18,
    marginBottom: 20,
  },

  infoTitle: {
    color: COLORS.brown,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  infoText: {
    color: COLORS.dark,
    lineHeight: 22,
    marginBottom: 15,
  },

  whatsappNumber: {
    color: '#25D366',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },

  whatsappButton: {
    backgroundColor: '#25D366',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 5,
  },

  whatsappButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 15,
  },

  payText: {
    color: COLORS.white,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  mutedText: {
    color: COLORS.muted,
    marginVertical: 8,
  },

  statusText: {
    color: COLORS.brown,
    fontWeight: 'bold',
    marginVertical: 12,
    lineHeight: 21,
  },

  messageArea: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
  },

  messageBubble: {
    backgroundColor: COLORS.light,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },

  myMessage: {
    backgroundColor: '#E6CBAE',
    alignSelf: 'flex-end',
  },

  messageSender: {
    fontWeight: 'bold',
    color: COLORS.brown,
    marginBottom: 4,
  },

  messageInputRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },

  messageInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
  },

  sendButton: {
    backgroundColor: COLORS.brown,
    padding: 12,
    borderRadius: 12,
    justifyContent: 'center',
  },

  accountCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
  },

  mainButton: {
    backgroundColor: COLORS.brown,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },

  mainButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },

  outlineButton: {
    borderColor: COLORS.brown,
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },

  outlineButtonText: {
    color: COLORS.brown,
    fontWeight: 'bold',
  },

  roleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },

  roleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.light,
    alignItems: 'center',
  },

  roleActive: {
    backgroundColor: '#C6A17E',
    borderWidth: 1,
    borderColor: COLORS.brown,
  },

  roleText: {
    color: COLORS.dark,
    fontWeight: 'bold',
  },

  navigation: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    justifyContent: 'space-around',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderColor: COLORS.light,
  },

  navItem: {
    alignItems: 'center',
    flex: 1,
  },

  navText: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 3,
  },

  navActive: {
    color: COLORS.brown,
    fontWeight: '900',
  },
});
