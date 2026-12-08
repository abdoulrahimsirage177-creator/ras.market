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

  // Nouvelles fonctions : description et plusieurs photos
  const [productDescription, setProductDescription] = useState('');
  const [productImages, setProductImages] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const [productStatus, setProductStatus] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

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
      .map(p => {
        const savedImages = Array.isArray(p.images) ? p.images : [];
        const allImages = savedImages.length > 0
          ? savedImages
          : (p.image_url ? [p.image_url] : []);

        return {
          ...p,
          id: String(p.id),
          price: Number(p.price),
          image_url: p.image_url || allImages[0] || null,
          images: allImages,
          description: p.description || '',
          emoji: p.category === 'Accessoires' ? '👜' : '👕',
        };
      });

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
  // 9. SÉLECTION DE PLUSIEURS PHOTOS
  // =====================================

  async function chooseProductImages() {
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
        allowsMultipleSelection: true,
        selectionLimit: 8,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setProductImages(result.assets);
        setProductStatus(
          `${result.assets.length} photo(s) sélectionnée(s).`
        );
      }
    } catch (error) {
      setProductStatus('Erreur photo : ' + error.message);
    }
  }

  // =====================================
  // 10. ENVOI D'UNE PHOTO VERS SUPABASE
  // =====================================

  async function uploadOneProductImage(asset) {
    if (!asset || !user) {
      throw new Error('Photo ou utilisateur manquant.');
    }

    const extension = (
      asset.fileName || asset.uri.split('.').pop() || 'jpg'
    )
      .split('.')
      .pop()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'jpg';

    const filePath = `${user.id}/${Date.now()}-${Math.random()
      .toString(36).slice(2)}.${extension}`;

    let fileBody;

    if (asset.file) {
      fileBody = asset.file;
    } else {
      const response = await fetch(asset.uri);

      if (!response.ok) {
        throw new Error('Impossible de lire une photo.');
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
      // Conserver les anciennes photos lors d'une modification
      const oldImages = editingProduct
        ? (editingProduct.images?.length
            ? editingProduct.images
            : (editingProduct.image_url
                ? [editingProduct.image_url]
                : []))
        : [];

      let newImageUrls = [];

      if (productImages.length > 0) {
        setProductStatus('Envoi des photos vers Supabase...');

        for (let i = 0; i < productImages.length; i++) {
          setProductStatus(
            `Envoi de la photo ${i + 1} sur ${productImages.length}...`
          );

          const url = await uploadOneProductImage(productImages[i]);
          newImageUrls.push(url);
        }
      }

      const allImages = [...oldImages, ...newImageUrls];

      const productData = {
        name: productName.trim(),
        description: productDescription.trim(),
        price,
        category: productCategory,
        image_url: allImages[0] || null,
        images: allImages,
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
          });
      }

      if (result.error) throw result.error;

      const wasEditing = !!editingProduct;

      setProductName('');
      setProductPrice('');
      setProductDescription('');
      setProductImages([]);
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
    setProductDescription(product.description || '');
    setProductImages([]);
    setProductStatus('Modification de ton article.');
    setPage('Vendeur');
  }

  function cancelEditing() {
    setEditingProduct(null);
    setProductName('');
    setProductPrice('');
    setProductDescription('');
    setProductImages([]);
    setProductStatus('');
  }

  // =====================================
  // 12. FICHE DÉTAILLÉE D'UN ARTICLE
  // =====================================

  function openProductDetails(product) {
    setSelectedProduct(product);
    setPhotoIndex(0);
    setPage('Details');
  }

  function ProductDetails() {
    if (!selectedProduct) {
      return (
        <View>
          <Text style={styles.empty}>Aucun article sélectionné.</Text>
          <TouchableOpacity
            style={styles.mainButton}
            onPress={() => setPage('Boutique')}
          >
            <Text style={styles.mainButtonText}>Retour à la boutique</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const images = selectedProduct.images?.length
      ? selectedProduct.images
      : (selectedProduct.image_url
          ? [selectedProduct.image_url]
          : []);

    const currentImage = images[photoIndex];

    return (
      <ScrollView keyboardShouldPersistTaps="handled">
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setPage('Boutique')}
        >
          <Text style={styles.backButtonText}>← Retour à la boutique</Text>
        </TouchableOpacity>

        <View style={styles.detailImageContainer}>
          {currentImage ? (
            <Image
              source={{ uri: currentImage }}
              style={styles.detailPhoto}
              resizeMode="contain"
            />
          ) : (
            <Text style={{ fontSize: 75 }}>
              {selectedProduct.emoji || '👕'}
            </Text>
          )}
        </View>

        {images.length > 1 && (
          <>
            <View style={styles.galleryControls}>
              <TouchableOpacity
                style={styles.galleryButton}
                onPress={() =>
                  setPhotoIndex((photoIndex - 1 + images.length) % images.length)
                }
              >
                <Text style={styles.galleryButtonText}>‹ Précédent</Text>
              </TouchableOpacity>

              <Text style={styles.galleryCounter}>
                {photoIndex + 1} / {images.length}
              </Text>

              <TouchableOpacity
                style={styles.galleryButton}
                onPress={() =>
                  setPhotoIndex((photoIndex + 1) % images.length)
                }
              >
                <Text style={styles.galleryButtonText}>Suivant ›</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {images.map((uri, index) => (
                <TouchableOpacity
                  key={`${uri}-${index}`}
                  onPress={() => setPhotoIndex(index)}
                  style={[
                    styles.thumbnailBox,
                    photoIndex === index && styles.thumbnailActive,
                  ]}
                >
                  <Image
                    source={{ uri }}
                    style={styles.thumbnailPhoto}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <View style={styles.detailCard}>
          <Text style={styles.detailCategory}>
            {selectedProduct.category}
          </Text>

          <Text style={styles.detailName}>
            {selectedProduct.name}
          </Text>

          <Text style={styles.detailPrice}>
            {money(selectedProduct.price)}
          </Text>

          <Text style={styles.detailHeading}>Description</Text>

          <Text style={styles.detailDescription}>
            {selectedProduct.description?.trim()
              ? selectedProduct.description
              : 'Aucune description disponible pour cet article.'}
          </Text>

          <TouchableOpacity
            style={styles.mainButton}
            onPress={() => addToCart(selectedProduct)}
          >
            <Text style={styles.mainButtonText}>
              🛒 Ajouter au panier
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // =====================================
  // 13. PANIER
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
  // 15. CARTE ARTICLE CLIQUABLE
  // =====================================

  function ProductCard({ item }) {
    const coverImage = item.images?.[0] || item.image_url;

    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => openProductDetails(item)}
        >
          <View style={styles.productImage}>
            {coverImage ? (
              <Image
                source={{ uri: coverImage }}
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

          <Text style={styles.detailLink}>Voir les détails →</Text>
        </TouchableOpacity>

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
      <ScrollView keyboardShouldPersistTaps="handled">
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

        <ScrollView horizontal keyboardShouldPersistTaps="handled">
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
            <React.Fragment key={item.id}>
              {ProductCard({ item })}
            </React.Fragment>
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
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.pageTitle}>Notre boutique</Text>

        <TextInput
          style={styles.field}
          placeholder="Rechercher un article..."
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView horizontal keyboardShouldPersistTaps="handled">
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
            <React.Fragment key={item.id}>
              {ProductCard({ item })}
            </React.Fragment>
          ))}
        </View>

        {filtered.length === 0 && (
          <Text style={styles.empty}>Aucun article trouvé.</Text>
        )}
      </ScrollView>
    );
  }

  // =====================================
  // 18. PANIER ET COMMANDE
  // =====================================

  function Cart() {
    return (
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.pageTitle}>Mon panier</Text>

        {cart.length === 0 ? (
          <Text style={styles.empty}>Ton panier est vide 🛒</Text>
        ) : (
          <>
            {cart.map(item => (
              <View key={item.id} style={styles.cartItem}>
                {(item.images?.[0] || item.image_url) ? (
                  <Image
                    source={{ uri: item.images?.[0] || item.image_url }}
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
  // 19. COMPTE CLIENT OU VENDEUR
  // =====================================

  function Account() {
    if (user) {
      return (
        <ScrollView keyboardShouldPersistTaps="handled">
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
  // 20. ESPACE VENDEUR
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

    const existingImages = editingProduct
      ? (editingProduct.images?.length
          ? editingProduct.images
          : (editingProduct.image_url
              ? [editingProduct.image_url]
              : []))
      : [];

    return (
      <ScrollView keyboardShouldPersistTaps="handled">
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

        <Text style={styles.sectionTitle}>Description de l'article</Text>

        <TextInput
          style={[styles.field, styles.descriptionField]}
          placeholder="Décris ton article : matière, taille, couleur, modèle..."
          value={productDescription}
          onChangeText={setProductDescription}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.sectionTitle}>Photos de l'article</Text>

        {existingImages.length > 0 && (
          <>
            <Text style={styles.mutedText}>
              Photos déjà enregistrées :
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {existingImages.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  style={styles.sellerThumbnail}
                />
              ))}
            </ScrollView>
          </>
        )}

        {productImages.length > 0 && (
          <>
            <Text style={styles.mutedText}>
              Nouvelles photos sélectionnées :
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {productImages.map((photo, index) => (
                <Image
                  key={`${photo.uri}-${index}`}
                  source={{ uri: photo.uri }}
                  style={styles.sellerThumbnail}
                />
              ))}
            </ScrollView>
          </>
        )}

        <Text style={styles.mutedText}>
          Tu peux sélectionner jusqu'à 8 nouvelles photos en une fois.
          Lors d'une modification, les anciennes photos seront conservées.
        </Text>

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={chooseProductImages}
        >
          <Text style={styles.outlineButtonText}>
            📷 Sélectionner plusieurs photos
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
                : 'Publier l’article'}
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
  // 21. NAVIGATION
  // =====================================

  const pages = {
    Accueil: Home(),
    Boutique: Shop(),
    Panier: Cart(),
    Compte: Account(),
    Vendeur: Seller(),
    Details: ProductDetails(),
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
      {Header()}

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
        {pages[page] || Home()}
      </View>

      <View style={styles.navigation}>
        {[
          ['Accueil', '🏠'],
          ['Boutique', '🛍️'],
          ['Panier', '🛒'],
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
// 22. STYLES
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

  detailLink: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 7,
    fontWeight: '600',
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

  descriptionField: {
    minHeight: 110,
    textAlignVertical: 'top',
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
    marginTop: 12,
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

  // Styles de la fiche détaillée
  backButton: {
    paddingVertical: 10,
    marginBottom: 10,
  },

  backButtonText: {
    color: COLORS.brown,
    fontWeight: 'bold',
    fontSize: 15,
  },

  detailImageContainer: {
    backgroundColor: COLORS.white,
    height: 300,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },

  detailPhoto: {
    width: '100%',
    height: '100%',
  },

  galleryControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  galleryButton: {
    backgroundColor: COLORS.brown,
    padding: 10,
    borderRadius: 9,
  },

  galleryButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },

  galleryCounter: {
    color: COLORS.dark,
    fontWeight: 'bold',
  },

  thumbnailBox: {
    width: 65,
    height: 65,
    borderRadius: 9,
    overflow: 'hidden',
    marginRight: 9,
    borderWidth: 2,
    borderColor: COLORS.light,
  },

  thumbnailActive: {
    borderColor: COLORS.brown,
  },

  thumbnailPhoto: {
    width: '100%',
    height: '100%',
  },

  detailCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    marginTop: 15,
    marginBottom: 25,
  },

  detailCategory: {
    color: COLORS.muted,
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
  },

  detailName: {
    color: COLORS.dark,
    fontSize: 24,
    fontWeight: '900',
    marginTop: 8,
  },

  detailPrice: {
    color: COLORS.brown,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 10,
  },

  detailHeading: {
    color: COLORS.dark,
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 8,
  },

  detailDescription: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },

  sellerThumbnail: {
    width: 85,
    height: 85,
    borderRadius: 10,
    marginRight: 10,
    marginBottom: 12,
    backgroundColor: COLORS.light,
  },
});
