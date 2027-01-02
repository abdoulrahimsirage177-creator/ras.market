import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
  Linking,
  StatusBar,
  Animated,
  useColorScheme,
  KeyboardAvoidingView,
} from 'react-native';
import { createClient } from '@supabase/supabase-js';
import * as ImagePicker from 'expo-image-picker';

const SUPABASE_URL = 'https://djaupzuzfawglcbrudmk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ETp47Re4y3v1IeFTcLRV5w_sa7z5cNc';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const SUBSCRIPTION_PRICE = 5000;
const SUBSCRIPTION_PHONE = '87069542';
const LIGHT = {
  beige: '#F7F1E9', cream: '#FBF7F2', brown: '#5C3D2E', darkBrown: '#3A2518',
  light: '#EDE4D8', muted: '#8B7B6B', white: '#FFFFFF', red: '#A33B2F',
  green: '#25D366', card: '#FFFFFF', input: '#FFFFFF', border: '#E8DFD3', tabBar: '#FFFFFF',
};
const DARK = {
  beige: '#1A1612', cream: '#241F1A', brown: '#C4A484', darkBrown: '#F5EDE4',
  light: '#2E2822', muted: '#A8998A', white: '#1A1612', red: '#E05A4C',
  green: '#2ECC71', card: '#241F1A', input: '#2A241E', border: '#3A322A', tabBar: '#1F1B17',
};

const money = (n) => `${Number(n || 0).toLocaleString('fr-FR')} FCFA`;
const categories = ['Tout', 'Vêtements', 'Accessoires'];

function normalizeNigerPhone(phone) {
  let number = String(phone || '').replace(/\D/g, '');
  if (number.startsWith('00227')) number = number.slice(2);
  if (number.startsWith('227')) return number.length === 11 ? number : null;
  if (number.startsWith('0') && number.length === 9) number = number.slice(1);
  if (number.length === 8) return '227' + number;
  return null;
}

function createStyles(C, isDark) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.beige },
    loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
    loadingText: { color: C.muted, fontSize: 15 },
    header: {
      backgroundColor: isDark ? '#2A241E' : C.brown,
      paddingHorizontal: 20, paddingVertical: 16,
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    },
    logo: { color: isDark ? C.brown : '#FFF', fontSize: 22, fontWeight: '800', letterSpacing: 1.2 },
    tagline: { color: isDark ? C.muted : 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2 },
    cartBtn: {
      backgroundColor: isDark ? 'rgba(196,164,132,0.15)' : 'rgba(255,255,255,0.15)',
      width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    },
    badge: {
      position: 'absolute', top: -4, right: -4, backgroundColor: C.red,
      minWidth: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4,
    },
    badgeText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
    content: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
    notice: {
      backgroundColor: C.light, marginHorizontal: 16, marginTop: 10, padding: 12,
      borderRadius: 12, flexDirection: 'row', alignItems: 'center',
    },
    noticeText: { flex: 1, color: C.darkBrown, fontSize: 13 },
    noticeClose: { color: C.brown, fontWeight: '700', padding: 4 },
    hero: {
      backgroundColor: isDark ? '#2A241E' : C.brown, borderRadius: 24, padding: 28, marginBottom: 8,
    },
    heroLabel: { color: isDark ? C.muted : 'rgba(255,255,255,0.7)', fontSize: 11, letterSpacing: 2, fontWeight: '600' },
    heroTitle: { color: isDark ? C.brown : '#FFF', fontSize: 32, fontWeight: '800', marginTop: 6, marginBottom: 10 },
    heroDesc: { color: isDark ? C.muted : 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 21, marginBottom: 20 },
    heroBtn: {
      backgroundColor: isDark ? C.brown : C.beige, paddingVertical: 13, paddingHorizontal: 20,
      borderRadius: 12, alignSelf: 'flex-start',
    },
    heroBtnText: { color: isDark ? '#1A1612' : C.brown, fontWeight: '700', fontSize: 14 },
    pageTitle: { color: C.darkBrown, fontSize: 26, fontWeight: '800', marginBottom: 16 },
    sectionTitle: { color: C.darkBrown, fontSize: 18, fontWeight: '700', marginTop: 22, marginBottom: 14 },
    fieldLabel: { color: C.muted, fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 4 },
    hint: { color: C.muted, fontSize: 12, marginBottom: 8 },
    chip: {
      backgroundColor: C.card, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 22,
      marginRight: 10, borderWidth: 1, borderColor: C.border,
    },
    chipActive: { backgroundColor: C.brown, borderColor: C.brown },
    chipText: { color: C.darkBrown, fontWeight: '600', fontSize: 13 },
    chipTextActive: { color: isDark ? '#1A1612' : '#FFF' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    card: {
      width: '48%', backgroundColor: C.card, borderRadius: 18, padding: 10, marginBottom: 14,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
      shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.25 : 0.06, shadowRadius: 10, elevation: 3,
    },
    cardImageWrap: {
      height: 130, borderRadius: 14, backgroundColor: C.cream, overflow: 'hidden',
      justifyContent: 'center', alignItems: 'center',
    },
    cardImage: { width: '100%', height: '100%' },
    cardEmoji: { fontSize: 42 },
    cardName: { color: C.darkBrown, fontWeight: '700', fontSize: 13, marginTop: 10, lineHeight: 18 },
    cardPrice: { color: C.brown, fontWeight: '800', fontSize: 14, marginTop: 4 },
    cardLink: { color: C.muted, fontSize: 11, marginTop: 6, fontWeight: '600' },
    cardAdd: {
      backgroundColor: C.brown, marginTop: 10, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
    },
    cardAddText: { color: isDark ? '#1A1612' : '#FFF', fontWeight: '700', fontSize: 12 },
    input: {
      backgroundColor: C.input, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
      marginBottom: 12, color: C.darkBrown, fontSize: 15, borderWidth: 1, borderColor: C.border,
    },
    textArea: { minHeight: 110, textAlignVertical: 'top' },
    primaryButton: {
      backgroundColor: C.brown, paddingVertical: 15, borderRadius: 14, alignItems: 'center', marginVertical: 8,
    },
    primaryButtonText: { color: isDark ? '#1A1612' : '#FFF', fontWeight: '700', fontSize: 15 },
    outlineButton: {
      borderWidth: 1.5, borderColor: C.brown, paddingVertical: 14, borderRadius: 14,
      alignItems: 'center', marginBottom: 12,
    },
    outlineButtonText: { color: C.brown, fontWeight: '700', fontSize: 14 },
    empty: { color: C.muted, textAlign: 'center', marginTop: 28, marginBottom: 16, fontSize: 15, lineHeight: 22 },
    emptyBox: { alignItems: 'center', paddingTop: 40 },
    emptyEmoji: { fontSize: 48, marginBottom: 8 },
    centered: { flex: 1, justifyContent: 'center', paddingHorizontal: 8 },
    cartRow: {
      backgroundColor: C.card, borderRadius: 16, padding: 14, marginBottom: 12,
      flexDirection: 'row', alignItems: 'center', gap: 12,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    cartImg: { width: 56, height: 56, borderRadius: 12 },
    cartImgPlaceholder: {
      width: 56, height: 56, borderRadius: 12, backgroundColor: C.cream,
      justifyContent: 'center', alignItems: 'center',
    },
    cartName: { color: C.darkBrown, fontWeight: '700', fontSize: 14 },
    cartPrice: { color: C.brown, fontWeight: '700', fontSize: 13, marginTop: 2 },
    qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
    qtyBtn: {
      width: 28, height: 28, borderRadius: 8, backgroundColor: C.light,
      justifyContent: 'center', alignItems: 'center',
    },
    qtyBtnText: { fontSize: 16, fontWeight: '700', color: C.darkBrown },
    qtyValue: { fontWeight: '700', color: C.darkBrown, minWidth: 18, textAlign: 'center' },
    removeText: { color: C.red, fontWeight: '600', fontSize: 12 },
    totalBox: {
      backgroundColor: C.light, borderRadius: 16, padding: 18,
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8,
    },
    totalLabel: { color: C.darkBrown, fontSize: 16, fontWeight: '600' },
    totalValue: { color: C.darkBrown, fontSize: 20, fontWeight: '800' },
    infoCard: {
      backgroundColor: C.card, borderRadius: 18, padding: 20, marginTop: 16, marginBottom: 12,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    infoTitle: { color: C.brown, fontSize: 16, fontWeight: '700', marginBottom: 8 },
    infoText: { color: C.darkBrown, fontSize: 14, lineHeight: 21, marginBottom: 10 },
    whatsappBtn: { backgroundColor: C.green, paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
    whatsappBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
    profileCard: {
      backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    avatar: {
      width: 72, height: 72, borderRadius: 36, backgroundColor: C.cream,
      justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    profileName: { color: C.darkBrown, fontSize: 18, fontWeight: '700' },
    profileMeta: { color: C.muted, fontSize: 13, marginTop: 4, textAlign: 'center' },
    roleBadge: {
      marginTop: 12, backgroundColor: C.light, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    },
    roleBadgeText: { color: C.brown, fontWeight: '700', fontSize: 12 },
    roleRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
    roleBtn: {
      flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: C.card,
      borderWidth: 1, borderColor: C.border, alignItems: 'center',
    },
    roleBtnActive: { backgroundColor: C.brown, borderColor: C.brown },
    roleBtnText: { color: C.darkBrown, fontWeight: '600' },
    roleBtnTextActive: { color: isDark ? '#1A1612' : '#FFF' },
    status: { color: C.brown, fontWeight: '600', marginVertical: 10, lineHeight: 20, textAlign: 'center' },
    sellerThumb: {
      width: 80, height: 80, borderRadius: 12, marginRight: 10, marginBottom: 10, backgroundColor: C.cream,
    },
    myProductRow: {
      backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
      flexDirection: 'row', alignItems: 'center', borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    editBtn: { backgroundColor: C.brown, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
    editBtnText: { color: isDark ? '#1A1612' : '#FFF', fontWeight: '700', fontSize: 12 },
    backRow: { paddingVertical: 8, marginBottom: 8 },
    detailHero: {
      height: 320, borderRadius: 20, backgroundColor: C.card, overflow: 'hidden',
      justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    detailPhoto: { width: '100%', height: '100%' },
    detailEmoji: { fontSize: 80 },
    galleryControls: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8,
    },
    galleryBtn: {
      backgroundColor: C.brown, width: 40, height: 40, borderRadius: 12,
      justifyContent: 'center', alignItems: 'center',
    },
    galleryBtnText: { color: isDark ? '#1A1612' : '#FFF', fontSize: 22, fontWeight: '600' },
    galleryCounter: { color: C.darkBrown, fontWeight: '700' },
    thumb: {
      width: 64, height: 64, borderRadius: 12, overflow: 'hidden', marginRight: 10,
      borderWidth: 2, borderColor: 'transparent',
    },
    thumbActive: { borderColor: C.brown },
    thumbImg: { width: '100%', height: '100%' },
    detailCard: {
      backgroundColor: C.card, borderRadius: 20, padding: 22, marginTop: 8, marginBottom: 28,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    detailCategory: {
      color: C.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase',
    },
    detailName: { color: C.darkBrown, fontSize: 24, fontWeight: '800', marginTop: 8 },
    detailPrice: { color: C.brown, fontSize: 22, fontWeight: '800', marginTop: 8 },
    divider: { height: 1, backgroundColor: C.border, marginVertical: 18 },
    detailLabel: { color: C.darkBrown, fontSize: 15, fontWeight: '700', marginBottom: 8 },
    detailDesc: { color: C.muted, fontSize: 15, lineHeight: 23, marginBottom: 8 },
    tabBar: {
      flexDirection: 'row', backgroundColor: C.tabBar, paddingTop: 10,
      paddingBottom: Platform.OS === 'ios' ? 22 : 12, borderTopWidth: 1, borderTopColor: C.border,
    },
    tabItem: { flex: 1, alignItems: 'center' },
    tabLabel: { fontSize: 10, color: C.muted, marginTop: 3, fontWeight: '500' },
    tabLabelActive: { color: C.brown, fontWeight: '800' },
    themeToggle: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 16,
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },

    // Styles de la boutique individuelle : mêmes couleurs que l'application
    shopBanner: {
      backgroundColor: isDark ? '#2A241E' : C.brown,
      borderRadius: 20, padding: 22, alignItems: 'center', marginBottom: 14,
    },
    shopAvatar: {
      width: 82, height: 82, borderRadius: 41, backgroundColor: C.cream,
      justifyContent: 'center', alignItems: 'center', marginBottom: 12,
      borderWidth: 3, borderColor: C.light,
    },
    shopName: {
      color: isDark ? C.brown : '#FFFFFF',
      fontSize: 22, fontWeight: '800', textAlign: 'center',
    },
    shopSubtitle: {
      color: isDark ? C.muted : 'rgba(255,255,255,0.8)',
      fontSize: 13, marginTop: 6, textAlign: 'center',
    },
    shopStats: {
      flexDirection: 'row', backgroundColor: C.card, borderRadius: 16,
      padding: 16, marginBottom: 14, justifyContent: 'space-around',
      borderWidth: isDark ? 1 : 0, borderColor: C.border,
    },
    shopStatValue: { color: C.brown, fontSize: 19, fontWeight: '800', textAlign: 'center' },
    shopStatLabel: { color: C.muted, fontSize: 11, marginTop: 4, textAlign: 'center' },
    shopTabs: {
      flexDirection: 'row', backgroundColor: C.card, borderRadius: 14,
      padding: 5, marginBottom: 16, borderWidth: 1, borderColor: C.border,
    },
    shopTab: {
      flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 10,
    },
    shopTabActive: { backgroundColor: C.brown },
    shopTabText: { color: C.muted, fontWeight: '700', fontSize: 12 },
    shopTabTextActive: { color: isDark ? '#1A1612' : '#FFFFFF' },
  });
}

function FadeInView({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 420, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

function ScaleButton({ children, onPress, style, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40 }).start()}
        disabled={disabled}
        style={style}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function App() {
  const systemScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemScheme === 'dark');
  const C = isDark ? DARK : LIGHT;
  const s = useMemo(() => createStyles(C, isDark), [isDark]);

  const [page, setPage] = useState('Accueil');

  // Tous les articles : utilisés pour la gestion des vendeurs et de l'administration.
  const [products, setProducts] = useState([]);

  // Articles visibles publiquement : uniquement ceux des vendeurs ayant un abonnement actif.
  const [publicProducts, setPublicProducts] = useState([]);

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
  const [authStatus, setAuthStatus] = useState('');
  const [notice, setNotice] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productCategory, setProductCategory] = useState('Vêtements');
  const [productDescription, setProductDescription] = useState('');
  const [productImages, setProductImages] = useState([]);
  const [productStatus, setProductStatus] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  // Boutique individuelle du vendeur
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerShopTab, setSellerShopTab] = useState('Produits');

  // États du système d'avis
  const [sellerReviews, setSellerReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);// États du système d'abonnement vendeur
  const [sellerSubscription, setSellerSubscription] = useState(null);
  const [latestPayment, setLatestPayment] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [proofImage, setProofImage] = useState(null);
  const [proofUploading, setProofUploading] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState('');

  const user = session?.user;
  const userRole =
    user?.app_metadata?.role === 'admin'
      ? 'admin'
      : user?.user_metadata?.role === 'seller'
        ? 'seller'
        : 'client';

  // Vérification de l'abonnement
  // L'administrateur n'est jamais bloqué.
  const subscriptionIsActive =
    userRole === 'admin' ||
    (
      sellerSubscription?.status === 'active' &&
      sellerSubscription?.expires_at &&
      new Date(sellerSubscription.expires_at).getTime() > Date.now()
    );

  useEffect(() => { setIsDark(systemScheme === 'dark'); }, [systemScheme]);

  function showNotice(title, messageText) {
    setNotice(`${title} : ${messageText}`);
    if (Platform.OS !== 'web') Alert.alert(title, messageText);
  }

  // Chargement de la session et des produits
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (mounted) setSession(data.session);
      } catch (error) {
        if (mounted) setNotice('Erreur de session : ' + error.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initialize();
    loadProducts();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (mounted) setSession(currentSession);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Chargement automatique de l'abonnement après connexion
  useEffect(() => {
    if (user && userRole === 'seller') {
      loadSellerSubscription();
    } else {
      setSellerSubscription(null);
      setLatestPayment(null);
      setSubscriptionMessage('');
      setProofImage(null);
    }
  }, [user?.id, userRole]);

  // Chargement des articles et filtrage selon les abonnements actifs
  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setNotice('Chargement impossible : ' + error.message);
      return;
    }

    const formatted = (data || [])
      .filter((p) => ['Vêtements', 'Accessoires'].includes(p.category))
      .map((p) => {
        const savedImages = Array.isArray(p.images) ? p.images : [];
        const allImages = savedImages.length > 0 ? savedImages : p.image_url ? [p.image_url] : [];

        return {
          ...p,
          id: String(p.id),
          price: Number(p.price),
          image_url: p.image_url || allImages[0] || null,
          images: allImages,
          description: p.description || '',
          seller_name: p.seller_name || '',
          seller_phone: p.seller_phone || '',
          emoji: p.category === 'Accessoires' ? '👜' : '👕',
        };
      });

    // On conserve TOUS les articles pour les vendeurs et l'administration.
    setProducts(formatted);

    // On demande à Supabase quels vendeurs possèdent un abonnement actif.
    try {
      const { data: activeSellers, error: activeSellersError } =
        await supabase.rpc('get_active_seller_ids');

      if (activeSellersError) {
        throw activeSellersError;
      }

      const activeSellerIds = new Set(
        (activeSellers || []).map((row) => String(row.seller_id))
      );

      // Seuls les articles des vendeurs actifs sont visibles publiquement.
      const visibleProducts = formatted.filter((product) =>
        activeSellerIds.has(String(product.seller_id))
      );

      setPublicProducts(visibleProducts);
    } catch (error) {
      // En cas d'erreur, aucun article n'est affiché publiquement.
      setPublicProducts([]);
      setNotice(
        'Vérification des abonnements impossible : ' + error.message
      );
    }
  }

  // =====================================
  // SYSTÈME D'ABONNEMENT VENDEUR
  // =====================================

  async function loadSellerSubscription() {
    if (!user || userRole !== 'seller') {
      setSellerSubscription(null);
      setLatestPayment(null);
      return;
    }

    setSubscriptionLoading(true);

    try {
      const { data: subscription, error: subscriptionError } = await supabase
        .from('seller_subscriptions')
        .select('*')
        .eq('seller_id', user.id)
        .maybeSingle();

      if (subscriptionError) throw subscriptionError;

      setSellerSubscription(subscription);

      const { data: payment, error: paymentError } = await supabase
        .from('subscription_payments')
        .select('*')
        .eq('seller_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (paymentError) throw paymentError;

      setLatestPayment(payment);
    } catch (error) {
      setSubscriptionMessage('Erreur abonnement : ' + error.message);
    } finally {
      setSubscriptionLoading(false);
    }
  }

  // Vérification réelle auprès de Supabase avant toute publication ou modification
  async function verifySellerSubscription() {
    if (userRole === 'admin') return true;

    if (!user || userRole !== 'seller') {
      setProductStatus('Un compte vendeur est nécessaire.');
      return false;
    }

    try {
      setProductStatus('Vérification de ton abonnement...');

      const { data, error } = await supabase
        .from('seller_subscriptions')
        .select('status, starts_at, expires_at')
        .eq('seller_id', user.id)
        .maybeSingle();

      if (error) throw error;

      setSellerSubscription(data);

      const active =
        data?.status === 'active' &&
        data?.expires_at &&
        new Date(data.expires_at).getTime() > Date.now();

      if (!active) {
        setProductStatus(
          'Abonnement requis : règle 5 000 FCFA pour 30 jours et attends la validation de l’administrateur.'
        );
        setPage('Vendeur');
        await loadSellerSubscription();
        return false;
      }

      return true;
    } catch (error) {
      setProductStatus('Impossible de vérifier ton abonnement : ' + error.message);
      return false;
    }
  }

  // Choisir la preuve de paiement
  async function chooseSubscriptionProof() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showNotice('Autorisation', 'Autorise l’accès à tes photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setProofImage(result.assets[0]);
        setSubscriptionMessage('Preuve de paiement sélectionnée.');
      }
    } catch (error) {
      setSubscriptionMessage('Erreur photo : ' + error.message);
    }
  }

  // Envoyer la preuve de paiement à l'administrateur
  async function submitSubscriptionProof() {
    if (!user || userRole !== 'seller') {
      setSubscriptionMessage('Connecte-toi avec un compte vendeur.');
      return;
    }

    if (!proofImage) {
      setSubscriptionMessage('Sélectionne d’abord ta preuve de paiement.');
      return;
    }

    if (latestPayment?.status === 'pending') {
      setSubscriptionMessage('Une preuve est déjà en attente de validation.');
      return;
    }

    setProofUploading(true);
    setSubscriptionMessage('Envoi de la preuve de paiement...');

    try {
      const extension = (proofImage.uri.split('.').pop() || 'jpg')
        .split('?')[0]
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'jpg';

      const filePath = `${user.id}/${Date.now()}.${extension}`;

      const response = await fetch(proofImage.uri);

      if (!response.ok) {
        throw new Error('Impossible de lire la photo sélectionnée.');
      }

      const fileBody = await response.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from('subscription-proofs')
        .upload(filePath, fileBody, {
          contentType: proofImage.mimeType || 'image/jpeg',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from('subscription_payments')
        .insert({
          seller_id: user.id,
          amount: SUBSCRIPTION_PRICE,
          proof_path: filePath,
          status: 'pending',
        });

      if (insertError) throw insertError;

      setProofImage(null);

      setSubscriptionMessage(
        'Preuve envoyée avec succès ! Ton paiement attend maintenant la validation de l’administrateur.'
      );

      await loadSellerSubscription();
    } catch (error) {
      setSubscriptionMessage('Erreur : ' + error.message);
    } finally {
      setProofUploading(false);
    }
  }

  // =====================================
  // BOUTIQUE INDIVIDUELLE DU VENDEUR
  // =====================================

  function openSellerShop(product) {
    if (!product) return;

    setSelectedSeller({
      id: product.seller_id || null,
      name: product.seller_name || 'Vendeur RAS MARKET',
      phone: product.seller_phone || '',
    });

    setSellerShopTab('Produits');
    setSellerReviews([]);
    setReviewRating(5);
    setReviewComment('');
    setPage('SellerShop');

    if (product.seller_id) {
      loadSellerReviews(product.seller_id);
    }
  }

  function openSellerShopFromProduct(product) {
    openSellerShop(product);
  }

  // La boutique publique affiche uniquement les articles des vendeurs actifs.
  const sellerShopProducts = useMemo(() => {
    if (!selectedSeller) return [];

    return publicProducts.filter((product) => {
      if (selectedSeller.id && product.seller_id) {
        return String(product.seller_id) === String(selectedSeller.id);
      }

      if (selectedSeller.phone && product.seller_phone) {
        return product.seller_phone === selectedSeller.phone;
      }

      return (
        product.seller_name &&
        product.seller_name === selectedSeller.name
      );
    });
  }, [publicProducts, selectedSeller]);

  function contactSellerWhatsApp() {
    if (!selectedSeller?.phone) {
      showNotice(
        'Numéro indisponible',
        'Ce vendeur n’a pas encore renseigné son numéro de téléphone.'
      );
      return;
    }

    const phoneNumber = normalizeNigerPhone(selectedSeller.phone);

    if (!phoneNumber) {
      showNotice('Numéro invalide', 'Le numéro WhatsApp de ce vendeur est incorrect.');
      return;
    }

    const message = encodeURIComponent(
      `Bonjour ${selectedSeller.name}, je vous contacte depuis RAS MARKET.`
    );

    Linking.openURL(`https://wa.me/${phoneNumber}?text=${message}`).catch(() => {
      showNotice('Erreur', 'Impossible d’ouvrir WhatsApp.');
    });
  }

  // =====================================
  // SYSTÈME D'AVIS CLIENTS
  // =====================================

  async function loadSellerReviews(sellerId) {
    if (!sellerId) {
      setSellerReviews([]);
      return;
    }

    setReviewsLoading(true);

    try {
      const { data, error } = await supabase
        .from('seller_reviews')
        .select('id, seller_id, client_id, client_name, rating, comment, created_at')
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setSellerReviews(data || []);
    } catch (error) {
      showNotice('Erreur des avis', error.message);
    } finally {
      setReviewsLoading(false);
    }
  }

  async function submitSellerReview() {
    if (!user) {
      showNotice('Connexion requise', 'Connecte-toi pour laisser un avis.');
      setPage('Compte');
      return;
    }

    if (userRole !== 'client') {
      showNotice('Action refusée', 'Seuls les clients peuvent laisser un avis.');
      return;
    }

    if (!selectedSeller?.id) {
      showNotice('Erreur', 'Identifiant du vendeur introuvable.');
      return;
    }

    if (String(selectedSeller.id) === String(user.id)) {
      showNotice('Impossible', 'Tu ne peux pas noter ta propre boutique.');
      return;
    }

    setReviewSubmitting(true);

    try {
      const clientName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        'Client RAS MARKET';

      const { error } = await supabase
        .from('seller_reviews')
        .upsert(
          {
            seller_id: selectedSeller.id,
            client_id: user.id,
            client_name: clientName,
            rating: reviewRating,
            comment: reviewComment.trim() || null,
          },
          {
            onConflict: 'seller_id,client_id',
          }
        );

      if (error) throw error;

      await loadSellerReviews(selectedSeller.id);

      showNotice('Merci !', 'Ton avis a été enregistré avec succès.');
    } catch (error) {
      showNotice('Erreur', 'Impossible d’enregistrer ton avis : ' + error.message);
    } finally {
      setReviewSubmitting(false);
    }
  }

  const averageSellerRating =
    sellerReviews.length > 0
      ? (
          sellerReviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0
          ) / sellerReviews.length
        ).toFixed(1)
      : '—';

  const mySellerReview = user
    ? sellerReviews.find((review) => review.client_id === user.id)
    : null;

  // =====================================
  // INSCRIPTION
  // =====================================

  async function signUp() {
    setAuthStatus('');

    if (!fullName.trim() || !phone.trim() || !email.trim() || password.length < 6) {
      setAuthStatus('Remplis tous les champs. Mot de passe : 6 caractères min.');
      return;
    }

    setLoading(true);
    setAuthStatus('Création du compte...');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: fullName.trim(), phone: phone.trim(), role: 'client' },
        },
      });

      if (error) throw error;

      if (data.session) {
        setSession(data.session);
        setAuthStatus('Compte créé avec succès !');
        setPassword('');
        setPage('Accueil');
      } else {
        setAuthStatus('Vérifie ta boîte e-mail pour confirmer ton compte.');
        setIsSignup(false);
      }
    } catch (error) {
      setAuthStatus("Erreur d'inscription : " + error.message);
    } finally {
      setLoading(false);
    }
  }

  // =====================================
  // CONNEXION
  // =====================================

  async function signIn() {
    setAuthStatus('');

    if (!email.trim() || !password) {
      setAuthStatus('Entre ton e-mail et ton mot de passe.');
      return;
    }

    setLoading(true);
    setAuthStatus('Connexion...');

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
  // DÉCONNEXION
  // =====================================

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      showNotice('Erreur', error.message);
      return;
    }

    setSession(null);
    setSellerSubscription(null);
    setLatestPayment(null);
    setProofImage(null);
    setPage('Accueil');
    setAuthStatus('');
    showNotice('Déconnexion', 'Tu es déconnecté.');
  }

  // =====================================
  // PHOTOS DES PRODUITS
  // =====================================

  async function chooseProductImages() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showNotice('Autorisation', 'Autorise l’accès à tes photos.');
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
        setProductStatus(`${result.assets.length} photo(s) sélectionnée(s).`);
      }
    } catch (error) {
      setProductStatus('Erreur photo : ' + error.message);
    }
  }

  async function uploadOneProductImage(asset) {
    if (!asset || !user) throw new Error('Photo ou utilisateur manquant.');

    const extension =
      (asset.fileName || asset.uri.split('.').pop() || 'jpg')
        .split('.')
        .pop()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'jpg';

    const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    let fileBody;

    if (asset.file) {
      fileBody = asset.file;
    } else {
      const response = await fetch(asset.uri);

      if (!response.ok) throw new Error('Impossible de lire une photo.');

      fileBody = await response.arrayBuffer();
    }

    const { error } = await supabase.storage.from('product-images').upload(filePath, fileBody, {
      contentType: asset.mimeType || 'image/jpeg',
      upsert: false,
    });

    if (error) throw error;

    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);

    if (!data?.publicUrl) throw new Error('URL introuvable.');

    return data.publicUrl;
  }

  // =====================================
  // INFORMATIONS DU VENDEUR
  // =====================================

  async function getSellerInfo() {
    if (!user) throw new Error('Utilisateur non connecté.');

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw new Error('Erreur de récupération du profil : ' + error.message);

    const sellerName =
      user.user_metadata?.full_name ||
      profile?.full_name ||
      fullName.trim() ||
      editingProduct?.seller_name ||
      'Vendeur RAS MARKET';

    const sellerPhone = String(
      user.user_metadata?.phone || profile?.phone || phone.trim() || editingProduct?.seller_phone || ''
    ).trim();

    if (!sellerPhone) {
      throw new Error('Ton numéro WhatsApp est absent de ton profil.');
    }

    return { seller_name: sellerName, seller_phone: sellerPhone };
  }

  // =====================================
  // PUBLICATION ET MODIFICATION PRODUIT
  // =====================================

  async function addProduct() {
    if (!user) {
      setProductStatus('Connecte-toi pour ajouter un article.');
      setPage('Compte');
      return;
    }

    if (userRole !== 'seller' && userRole !== 'admin') {
      setProductStatus('Compte vendeur requis.');
      return;
    }

    // Un vendeur doit obligatoirement avoir un abonnement actif.
    // L'administrateur n'est pas soumis à cette vérification.
    if (userRole === 'seller') {
      const allowed = await verifySellerSubscription();
      if (!allowed) return;
    }

    if (!productName.trim()) {
      setProductStatus('Entre le nom de l’article.');
      return;
    }

    const price = Number(productPrice);

    if (!productPrice || !Number.isFinite(price) || price <= 0) {
      setProductStatus('Prix invalide.');
      return;
    }

    setUploading(true);
    setProductStatus('Enregistrement...');

    try {
      const oldImages = editingProduct
        ? editingProduct.images?.length
          ? editingProduct.images
          : editingProduct.image_url
            ? [editingProduct.image_url]
            : []
        : [];

      const newImageUrls = [];

      if (productImages.length > 0) {
        for (let i = 0; i < productImages.length; i++) {
          setProductStatus(`Photo ${i + 1}/${productImages.length}...`);
          newImageUrls.push(await uploadOneProductImage(productImages[i]));
        }
      }

      const allImages = [...oldImages, ...newImageUrls];

      setProductStatus('Récupération du profil vendeur...');

      const sellerInfo = await getSellerInfo();

      const productData = {
        name: productName.trim(),
        description: productDescription.trim(),
        price,
        category: productCategory,
        image_url: allImages[0] || null,
        images: allImages,
        seller_name: sellerInfo.seller_name,
        seller_phone: sellerInfo.seller_phone,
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
          .insert({ ...productData, seller_id: user.id });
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
        wasEditing ? 'Article modifié avec succès !' : 'Article publié avec succès !'
      );
    } catch (error) {
      setProductStatus('Erreur : ' + error.message);
    } finally {
      setUploading(false);
    }
  }

  // Modification d'un article : contrôle de l'abonnement avant ouverture
  async function startEditing(product) {if (userRole === 'seller') {
      const allowed = await verifySellerSubscription();
      if (!allowed) return;
    }

    if (userRole !== 'seller' && userRole !== 'admin') {
      setProductStatus('Action réservée aux vendeurs.');
      return;
    }

    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(String(product.price));
    setProductCategory(product.category);
    setProductDescription(product.description || '');
    setProductImages([]);
    setProductStatus('Modification en cours.');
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
  // PANIER
  // =====================================

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  function addToCart(product) {
    const found = cart.find((item) => item.id === product.id);

    if (found) {
      setCart(cart.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }

    showNotice('Panier', `${product.name} ajouté.`);
  }

  function updateQty(id, delta) {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
        .filter((item) => item.qty > 0)
    );
  }

  function removeFromCart(id) {
    setCart(cart.filter((item) => item.id !== id));
  }

  // =====================================
  // COMMANDE WHATSAPP
  // =====================================

  async function openWhatsAppOrder(sellerItems) {
    if (!sellerItems?.length) {
      showNotice('Panier vide', 'Ajoute d’abord un article.');
      return;
    }

    const seller = sellerItems[0];
    const sellerName = seller.seller_name || 'Vendeur RAS MARKET';
    const sellerPhone = normalizeNigerPhone(seller.seller_phone);

    if (!sellerPhone) {
      showNotice('Numéro WhatsApp manquant', `Le vendeur ${sellerName} doit enregistrer un numéro valide.`);
      return;
    }

    const sellerTotal = sellerItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * item.qty,
      0
    );

    const orderDetails = sellerItems
      .map((item) => `- ${item.name} | Quantité : ${item.qty} | ${money(item.price * item.qty)}`)
      .join('\n');

    const message =
      `Bonjour ${sellerName} ! 👋\n\n` +
      `Je souhaite commander les articles suivants sur RAS MARKET :\n\n` +
      `${orderDetails}\n\nTOTAL : ${money(sellerTotal)}\n\n` +
      `Merci de confirmer la disponibilité de ma commande.`;

    try {
      await Linking.openURL(`https://wa.me/${sellerPhone}?text=${encodeURIComponent(message)}`);
    } catch {
      showNotice('Erreur', 'Impossible d’ouvrir WhatsApp.');
    }
  }

  // =====================================
  // DÉTAILS DU PRODUIT
  // =====================================

  function openProductDetails(product) {
    setSelectedProduct(product);
    setPhotoIndex(0);
    setPage('Details');
  }

  // =====================================
  // PRÉPARATION DES PAGES ET DES LISTES
  // =====================================

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Seuls les articles des vendeurs abonnés sont visibles dans la boutique publique.
  const filteredProducts = publicProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'Tout' || p.category === category)
  );

  const sellerGroups = Object.values(
    cart.reduce((groups, item) => {
      const key = item.seller_id || item.seller_phone || item.id;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
      return groups;
    }, {})
  );

  // Le vendeur conserve l'accès à tous ses propres articles, même si son abonnement expire.
  const myProducts = user ? products.filter((p) => p.seller_id === user.id) : [];

  const existingImages = editingProduct
    ? editingProduct.images?.length
      ? editingProduct.images
      : editingProduct.image_url
        ? [editingProduct.image_url]
        : []
    : [];

  // =====================================
  // CHARGEMENT
  // =====================================

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={C.beige} />
        <View style={s.loadingBox}>
          <ActivityIndicator size="large" color={C.brown} />
          <Text style={s.loadingText}>Chargement de RAS MARKET...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // =====================================
  // INTERFACE PRINCIPALE
  // =====================================

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={isDark ? '#2A241E' : C.brown} />

      <View style={s.header}>
        <View>
          <Text style={s.logo}>RAS MARKET</Text>
          <Text style={s.tagline}>La boutique en ligne</Text>
        </View>

        <TouchableOpacity style={s.cartBtn} onPress={() => setPage('Panier')} activeOpacity={0.85}>
          <Text style={{ fontSize: 20 }}>🛒</Text>
          {cartCount > 0 && (
            <View style={s.badge}>
              <Text style={s.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {notice !== '' && (
        <TouchableOpacity style={s.notice} onPress={() => setNotice('')}>
          <Text style={s.noticeText}>{notice}</Text>
          <Text style={s.noticeClose}>✕</Text>
        </TouchableOpacity>
      )}

      <View style={s.content}>{/* ACCUEIL */}
        {page === 'Accueil' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <FadeInView>
              <View style={s.hero}>
                <Text style={s.heroLabel}>BIENVENUE CHEZ</Text>
                <Text style={s.heroTitle}>RAS MARKET</Text>
                <Text style={s.heroDesc}>
                  Découvrez une sélection raffinée de vêtements et accessoires.
                </Text>
                <ScaleButton style={s.heroBtn} onPress={() => setPage('Boutique')}>
                  <Text style={s.heroBtnText}>Découvrir la boutique</Text>
                </ScaleButton>
              </View>
            </FadeInView>
            <Text style={s.sectionTitle}>Nos catégories</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {categories.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[s.chip, category === c && s.chipActive]}
                  onPress={() => {
                    setCategory(c);
                    setPage('Boutique');
                  }}
                >
                  <Text style={[s.chipText, category === c && s.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={s.sectionTitle}>Sélection du moment</Text>
            <View style={s.grid}>
              {publicProducts.slice(0, 4).map((item, i) => {
                const cover = item.images?.[0] || item.image_url;
                return (
                  <FadeInView key={item.id} delay={i * 60} style={s.card}>
                    <TouchableOpacity activeOpacity={0.9} onPress={() => openProductDetails(item)}>
                      <View style={s.cardImageWrap}>
                        {cover ? (
                          <Image source={{ uri: cover }} style={s.cardImage} resizeMode="cover" />
                        ) : (
                          <Text style={s.cardEmoji}>{item.emoji || '👕'}</Text>
                        )}
                      </View>
                      <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                      <Text style={s.cardPrice}>{money(item.price)}</Text>
                      <Text style={s.cardLink}>Voir les détails →</Text>
                    </TouchableOpacity>
                    <ScaleButton style={s.cardAdd} onPress={() => addToCart(item)}>
                      <Text style={s.cardAddText}>Ajouter</Text>
                    </ScaleButton>
                  </FadeInView>
                );
              })}
            </View>
            {publicProducts.length === 0 && (
              <Text style={s.empty}>Les articles seront bientôt disponibles.</Text>
            )}
          </ScrollView>
        )}

        {/* BOUTIQUE */}
        {page === 'Boutique' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <Text style={s.pageTitle}>Boutique</Text>
            <TextInput
              style={s.input}
              placeholder="Rechercher un article..."
              placeholderTextColor={C.muted}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
              blurOnSubmit={false}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ marginBottom: 12 }}
            >
              {categories.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[s.chip, category === c && s.chipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text style={[s.chipText, category === c && s.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={s.grid}>
              {filteredProducts.map((item, i) => {
                const cover = item.images?.[0] || item.image_url;
                return (
                  <FadeInView key={item.id} delay={i * 40} style={s.card}>
                    <TouchableOpacity activeOpacity={0.9} onPress={() => openProductDetails(item)}>
                      <View style={s.cardImageWrap}>
                        {cover ? (
                          <Image source={{ uri: cover }} style={s.cardImage} resizeMode="cover" />
                        ) : (
                          <Text style={s.cardEmoji}>{item.emoji || '👕'}</Text>
                        )}
                      </View>
                      <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                      <Text style={s.cardPrice}>{money(item.price)}</Text>
                      <Text style={s.cardLink}>Voir les détails →</Text>
                    </TouchableOpacity>
                    <ScaleButton style={s.cardAdd} onPress={() => addToCart(item)}>
                      <Text style={s.cardAddText}>Ajouter</Text>
                    </ScaleButton>
                  </FadeInView>
                );
              })}
            </View>
            {filteredProducts.length === 0 && (
              <Text style={s.empty}>Aucun article trouvé.</Text>
            )}
          </ScrollView>
        )}

        {/* PANIER */}
        {page === 'Panier' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <Text style={s.pageTitle}>Mon panier</Text>
            {cart.length === 0 ? (
              <View style={s.emptyBox}>
                <Text style={s.emptyEmoji}>🛒</Text>
                <Text style={s.empty}>Ton panier est vide</Text>
                <ScaleButton style={s.primaryButton} onPress={() => setPage('Boutique')}>
                  <Text style={s.primaryButtonText}>Continuer mes achats</Text>
                </ScaleButton>
              </View>
            ) : (
              <>
                {cart.map((item) => (
                  <View key={item.id} style={s.cartRow}>
                    {item.images?.[0] || item.image_url ? (
                      <Image
                        source={{ uri: item.images?.[0] || item.image_url }}
                        style={s.cartImg}
                      />
                    ) : (
                      <View style={s.cartImgPlaceholder}>
                        <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={s.cartName} numberOfLines={1}>{item.name}</Text>
                      <Text style={s.cartPrice}>{money(item.price)}</Text>
                      <View style={s.qtyRow}>
                        <TouchableOpacity style={s.qtyBtn} onPress={() => updateQty(item.id, -1)}>
                          <Text style={s.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={s.qtyValue}>{item.qty}</Text>
                        <TouchableOpacity style={s.qtyBtn} onPress={() => updateQty(item.id, 1)}>
                          <Text style={s.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={s.hint}>
                        Vendeur : {item.seller_name || 'Vendeur RAS MARKET'}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                      <Text style={s.removeText}>Retirer</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <View style={s.totalBox}>
                  <Text style={s.totalLabel}>Total général</Text>
                  <Text style={s.totalValue}>{money(total)}</Text>
                </View>
                <Text style={s.sectionTitle}>Commander auprès des vendeurs</Text>
                {sellerGroups.map((sellerItems, index) => {
                  const seller = sellerItems[0];
                  const sellerTotal = sellerItems.reduce((sum, item) => sum + item.price * item.qty, 0);
                  const sellerName = seller.seller_name || 'Vendeur RAS MARKET';
                  const validPhone = normalizeNigerPhone(seller.seller_phone);
                  return (
                    <View
                      key={seller.seller_id || seller.seller_phone || index}
                      style={s.infoCard}
                    >
                      <Text style={s.infoTitle}>🏪 {sellerName}</Text>
                      <Text style={s.infoText}>
                        Ta commande sera envoyée directement à ce vendeur.
                      </Text>
                      {sellerItems.map((item) => (
                        <Text key={item.id} style={s.infoText}>
                          • {item.name} × {item.qty}
                        </Text>
                      ))}
                      <View style={s.divider} />
                      <Text style={s.totalLabel}>Sous-total : {money(sellerTotal)}</Text>
                      {validPhone ? (
                        <ScaleButton
                          style={[s.whatsappBtn, { marginTop: 14 }]}
                          onPress={() => openWhatsAppOrder(sellerItems)}
                        >
                          <Text style={s.whatsappBtnText}>🟢 Commander chez ce vendeur</Text>
                        </ScaleButton>
                      ) : (
                        <Text style={s.status}>
                          Ce vendeur doit enregistrer un numéro WhatsApp valide.
                        </Text>
                      )}
                    </View>
                  );
                })}
              </>
            )}
          </ScrollView>
        )}

        {/* COMPTE */}
        {page === 'Compte' && (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              contentContainerStyle={{ paddingBottom: 60 }}
            >
              <Text style={s.pageTitle}>Mon compte</Text>

              <View style={s.themeToggle}>
                <Text style={s.themeToggleText}>
                  {isDark ? '🌙 Mode sombre' : '☀️ Mode clair'}
                </Text>
                <TouchableOpacity
                  onPress={() => setIsDark(!isDark)}
                  style={{
                    backgroundColor: isDark ? C.brown : C.light,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ color: isDark ? '#1A1612' : C.darkBrown, fontWeight: '700' }}>
                    {isDark ? 'Clair' : 'Sombre'}
                  </Text>
                </TouchableOpacity>
              </View>

              {user ? (
                <>
                  <View style={s.profileCard}>
                    <View style={s.avatar}>
                      <Text style={{ fontSize: 36 }}>👤</Text>
                    </View>
                    <Text style={s.profileName}>
                      {user.user_metadata?.full_name || 'Bienvenue'}
                    </Text>
                    <Text style={s.profileMeta}>{user.email}</Text>
                    <Text style={s.profileMeta}>
                      {user.user_metadata?.phone || 'Téléphone non renseigné'}
                    </Text>
                    <View style={s.roleBadge}>
                      <Text style={s.roleBadgeText}>
                        {userRole === 'admin'
                          ? 'Administrateur'
                          : userRole === 'seller'
                            ? 'Vendeur'
                            : 'Client'}
                      </Text>
                    </View>
                  </View>
                  <ScaleButton style={s.primaryButton} onPress={signOut}>
                    <Text style={s.primaryButtonText}>Se déconnecter</Text>
                  </ScaleButton>
                </>
              ) : (
                <>
                  <View style={s.profileCard}>
                    <View style={s.avatar}>
                      <Text style={{ fontSize: 36 }}>👤</Text>
                    </View>
                    <Text style={s.profileName}>Bienvenue</Text>
                    <Text style={s.profileMeta}>
                      Crée ton compte ou connecte-toi pour continuer.
                    </Text>
                  </View>

                  {isSignup && (
                    <>
                      <TextInput
                        style={s.input}
                        placeholder="Nom complet"
                        placeholderTextColor={C.muted}
                        value={fullName}
                        onChangeText={setFullName}
                        returnKeyType="next"
                        blurOnSubmit={false}
                      />
                      <TextInput
                        style={s.input}
                        placeholder="Numéro de téléphone WhatsApp"
                        placeholderTextColor={C.muted}
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                        returnKeyType="next"
                        blurOnSubmit={false}
                      />
                    </>
                  )}

                  <TextInput
                    style={s.input}
                    placeholder="Adresse e-mail"
                    placeholderTextColor={C.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={setEmail}
                    returnKeyType="next"
                    blurOnSubmit={false}
                  />
                  <TextInput
                    style={s.input}
                    placeholder="Mot de passe (6 caractères min.)"
                    placeholderTextColor={C.muted}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    returnKeyType="done"
                    onSubmitEditing={isSignup ? signUp : signIn}
                  />

                  <ScaleButton
                    style={[s.primaryButton, loading && { opacity: 0.65 }]}
                    onPress={isSignup ? signUp : signIn}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color={isDark ? '#1A1612' : '#FFF'} />
                    ) : (
                      <Text style={s.primaryButtonText}>
                        {isSignup ? 'Créer mon compte' : 'Se connecter'}
                      </Text>
                    )}
                  </ScaleButton>

                  {authStatus !== '' && <Text style={s.status}>{authStatus}</Text>}

                  <TouchableOpacity
                    style={s.outlineButton}
                    onPress={() => {
                      setIsSignup(!isSignup);
                      setAuthStatus('');
                    }}
                  >
                    <Text style={s.outlineButtonText}>
                      {isSignup
                        ? 'J’ai déjà un compte → Me connecter'
                        : 'Créer un nouveau compte'}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        )}

        {/* ESPACE VENDEUR */}
        {page === 'Vendeur' && (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              contentContainerStyle={{ paddingBottom: 60 }}
            >
              <Text style={s.pageTitle}>Espace vendeur</Text>

              {!user ? (
                <View style={s.centered}>
                  <Text style={s.empty}>Connecte-toi avec un compte vendeur pour publier.</Text>
                  <ScaleButton
                    style={s.primaryButton}
                    onPress={() => {
                      setIsSignup(true);
                      setPage('Compte');
                    }}
                  >
                    <Text style={s.primaryButtonText}>Créer un compte</Text>
                  </ScaleButton>
                </View>
              ) : userRole !== 'seller' && userRole !== 'admin' ? (
                <View style={s.centered}>
                  <Text style={s.empty}>
                    Ton compte n’est pas un compte vendeur.{'\n'}
                    Contacte l’administrateur pour activer le rôle vendeur.
                  </Text>
                </View>
              ) : (
                <>
                  <View style={s.profileCard}>
                    <Text style={{ fontSize: 34 }}>🏪</Text>
                    <Text style={s.profileName}>Vends sur RAS MARKET</Text>
                    <Text style={s.profileMeta}>
                      Publie et gère tes vêtements & accessoires.
                    </Text>
                    <Text style={s.profileMeta}>
                      Tes commandes arriveront directement sur ton WhatsApp.
                    </Text>
                  </View>

                  {/* ABONNEMENT VENDEUR */}
                  {userRole === 'seller' && (
                    <View style={s.infoCard}>
                      <Text style={s.infoTitle}>💳 Abonnement vendeur</Text>

                      <Text style={s.infoText}>
                        Pour publier et modifier tes articles, ton abonnement doit être actif.
                      </Text>

                      <View style={s.divider} />

                      <Text style={s.infoTitle}>5 000 FCFA / 30 jours</Text>
                      <Text style={s.infoText}>
                        Numéro de paiement :
                      </Text>
                      <Text
                        selectable
                        style={[
                          s.detailPrice,
                          { textAlign: 'center', marginVertical: 8 },
                        ]}
                      >
                        87069542
                      </Text>

                      {subscriptionLoading ? (
                        <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                          <ActivityIndicator size="small" color={C.brown} />
                          <Text style={s.hint}>Chargement de ton abonnement...</Text>
                        </View>
                      ) : (
                        <>
                          <View style={s.divider} />

                          <Text style={s.infoTitle}>Statut de ton abonnement</Text>

                          {subscriptionIsActive ? (
                            <>
                              <Text style={[s.infoText, { color: '#238636', fontWeight: '700' }]}>
                                ✓ Abonnement actif
                              </Text>
                              {sellerSubscription?.expires_at && (
                                <Text style={s.infoText}>
                                  Expire le : {new Date(sellerSubscription.expires_at).toLocaleDateString('fr-FR')}
                                </Text>
                              )}
                            </>
                          ) : (
                            <Text style={[s.infoText, { color: '#B54735', fontWeight: '700' }]}>
                              Abonnement inactif ou expiré
                            </Text>
                          )}

                          {latestPayment?.status === 'pending' && (
                            <View style={{ marginTop: 10 }}>
                              <Text style={[s.infoText, { color: '#B7791F', fontWeight: '700' }]}>
                                ⏳ Preuve envoyée : en attente de validation.
                              </Text>
                              <Text style={s.hint}>
                                L’administrateur doit vérifier ton paiement avant l’activation.
                              </Text>
                            </View>
                          )}

                          {latestPayment?.status === 'rejected' && (
                            <View style={{ marginTop: 10 }}>
                              <Text style={[s.infoText, { color: '#B54735', fontWeight: '700' }]}>
                                ✕ Dernière preuve refusée.
                              </Text>
                              {latestPayment.rejection_reason ? (
                                <Text style={s.infoText}>
                                  Motif : {latestPayment.rejection_reason}
                                </Text>
                              ) : null}
                              <Text style={s.hint}>
                                Vérifie ton paiement puis envoie une nouvelle preuve.
                              </Text>
                            </View>
                          )}

                          {latestPayment?.status === 'approved' && (
                            <Text style={[s.infoText, { color: '#238636', fontWeight: '700' }]}>
                              ✓ Ton dernier paiement a été approuvé.
                            </Text>
                          )}
                        </>
                      )}

                      <View style={s.divider} />

                      <Text style={s.infoTitle}>Envoyer une preuve de paiement</Text>
                      <Text style={s.infoText}>
                        Effectue ton paiement au numéro indiqué, puis sélectionne une capture d’écran claire.
                      </Text>

                      {proofImage ? (
                        <View style={{ marginVertical: 12 }}>
                          <Image
                            source={{ uri: proofImage.uri }}
                            style={{
                              width: '100%',
                              height: 220,
                              borderRadius: 12,
                              backgroundColor: C.light,
                            }}
                            resizeMode="contain"
                          />
                          <TouchableOpacity
                            style={s.outlineButton}
                            onPress={() => setProofImage(null)}
                          >
                            <Text style={s.outlineButtonText}>Retirer cette image</Text>
                          </TouchableOpacity>
                        </View>
                      ) : null}

                      <TouchableOpacity
                        style={s.outlineButton}
                        onPress={chooseSubscriptionProof}
                        disabled={proofUploading}
                      >
                        <Text style={s.outlineButtonText}>
                          📷 Choisir une capture de paiement
                        </Text>
                      </TouchableOpacity>

                      <ScaleButton
                        style={[
                          s.primaryButton,
                          (proofUploading || latestPayment?.status === 'pending') && { opacity: 0.6 },
                        ]}
                        onPress={submitSubscriptionProof}
                        disabled={proofUploading || latestPayment?.status === 'pending'}
                      >
                        {proofUploading ? (
                          <ActivityIndicator color={isDark ? '#1A1612' : '#FFF'} />
                        ) : (
                          <Text style={s.primaryButtonText}>
                            Envoyer ma preuve de paiement
                          </Text>
                        )}
                      </ScaleButton>

                      {subscriptionMessage !== '' && (
                        <Text style={s.status}>{subscriptionMessage}</Text>
                      )}

                      <Text style={s.hint}>
                        Ton abonnement commence uniquement après validation de ton paiement par l’administrateur.
                      </Text>
                    </View>
                  )}

                  <Text style={s.sectionTitle}>
                    {editingProduct ? 'Modifier un article' : 'Nouvel article'}
                  </Text>

                  <TextInput
                    style={s.input}
                    placeholder="Nom de l'article"
                    placeholderTextColor={C.muted}
                    value={productName}
                    onChangeText={setProductName}
                    returnKeyType="next"
                    blurOnSubmit={false}
                  />
                  <TextInput
                    style={s.input}
                    placeholder="Prix en FCFA"
                    placeholderTextColor={C.muted}
                    keyboardType="numeric"
                    value={productPrice}
                    onChangeText={setProductPrice}
                    returnKeyType="next"
                    blurOnSubmit={false}
                  />

                  <Text style={s.fieldLabel}>Catégorie</Text>
                  <View style={s.roleRow}>
                    {['Vêtements', 'Accessoires'].map((c) => (
                      <TouchableOpacity
                        key={c}
                        style={[s.roleBtn, productCategory === c && s.roleBtnActive]}
                        onPress={() => setProductCategory(c)}
                      >
                        <Text
                          style={[
                            s.roleBtnText,
                            productCategory === c && s.roleBtnTextActive,
                          ]}
                        >
                          {c}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={s.fieldLabel}>Description</Text>
                  <TextInput
                    style={[s.input, s.textArea]}
                    placeholder="Matière, taille, couleur, modèle..."
                    placeholderTextColor={C.muted}
                    value={productDescription}
                    onChangeText={setProductDescription}
                    multiline
                    textAlignVertical="top"
                    blurOnSubmit={false}
                  />

                  <Text style={s.fieldLabel}>Photos (max 8)</Text>
                  {existingImages.length > 0 && (
                    <>
                      <Text style={s.hint}>Photos déjà enregistrées</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                        {existingImages.map((uri, index) => (
                          <Image key={`${uri}-${index}`} source={{ uri }} style={s.sellerThumb} />
                        ))}
                      </ScrollView>
                    </>
                  )}
                  {productImages.length > 0 && (
                    <>
                      <Text style={s.hint}>Nouvelles photos sélectionnées</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                        {productImages.map((photo, index) => (
                          <Image
                            key={`${photo.uri}-${index}`}
                            source={{ uri: photo.uri }}
                            style={s.sellerThumb}
                          />
                        ))}
                      </ScrollView>
                    </>
                  )}

                  <TouchableOpacity style={s.outlineButton} onPress={chooseProductImages}>
                    <Text style={s.outlineButtonText}>📷 Sélectionner des photos</Text>
                  </TouchableOpacity>

                  <ScaleButton
                    style={[s.primaryButton, uploading && { opacity: 0.65 }]}
                    onPress={addProduct}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <ActivityIndicator color={isDark ? '#1A1612' : '#FFF'} />
                    ) : (
                      <Text style={s.primaryButtonText}>
                        {editingProduct ? 'Enregistrer' : 'Publier l’article'}
                      </Text>
                    )}
                  </ScaleButton>

                  {editingProduct && (
                    <TouchableOpacity style={s.outlineButton} onPress={cancelEditing}>
                      <Text style={s.outlineButtonText}>Annuler</Text>
                    </TouchableOpacity>
                  )}

                  {productStatus !== '' && <Text style={s.status}>{productStatus}</Text>}

                  <Text style={s.sectionTitle}>Mes articles</Text>
                  {myProducts.map((item) => (
                    <View key={item.id} style={s.myProductRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.cartName}>{item.name}</Text>
                        <Text style={s.cartPrice}>{money(item.price)}</Text>
                      </View>
                      <TouchableOpacity style={s.editBtn} onPress={() => startEditing(item)}>
                        <Text style={s.editBtnText}>Modifier</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  {myProducts.length === 0 && (
                    <Text style={s.empty}>Tu n’as pas encore publié d’article.</Text>
                  )}
                </>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        )}

        {/* DETAILS DE L'ARTICLE */}
        {page === 'Details' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {!selectedProduct ? (
              <View style={s.centered}>
                <Text style={s.empty}>Aucun article sélectionné.</Text>
                <ScaleButton style={s.primaryButton} onPress={() => setPage('Boutique')}>
                  <Text style={s.primaryButtonText}>Retour à la boutique</Text>
                </ScaleButton>
              </View>
            ) : (
              <>
                <TouchableOpacity style={s.backRow} onPress={() => setPage('Boutique')}>
                  <Text style={s.backText}>← Retour</Text>
                </TouchableOpacity>

                <FadeInView>
                  <View style={s.detailHero}>
                    {(selectedProduct.images?.length
                      ? selectedProduct.images
                      : selectedProduct.image_url
                        ? [selectedProduct.image_url]
                        : [])[photoIndex] ? (
                      <Image
                        source={{
                          uri: (selectedProduct.images?.length
                            ? selectedProduct.images
                            : [selectedProduct.image_url])[photoIndex],
                        }}
                        style={s.detailPhoto}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={s.detailEmoji}>{selectedProduct.emoji || '👕'}</Text>
                    )}
                  </View>
                </FadeInView>

                {((selectedProduct.images?.length
                  ? selectedProduct.images
                  : selectedProduct.image_url
                    ? [selectedProduct.image_url]
                    : []).length > 1) && (
                  <>
                    <View style={s.galleryControls}>
                      <TouchableOpacity
                        style={s.galleryBtn}
                        onPress={() => {
                          const imgs = selectedProduct.images?.length
                            ? selectedProduct.images
                            : [selectedProduct.image_url];
                          setPhotoIndex((photoIndex - 1 + imgs.length) % imgs.length);
                        }}
                      >
                        <Text style={s.galleryBtnText}>‹</Text>
                      </TouchableOpacity>
                      <Text style={s.galleryCounter}>
                        {photoIndex + 1} /{' '}
                        {(selectedProduct.images?.length
                          ? selectedProduct.images
                          : [selectedProduct.image_url]).length}
                      </Text>
                      <TouchableOpacity
                        style={s.galleryBtn}
                        onPress={() => {
                          const imgs = selectedProduct.images?.length
                            ? selectedProduct.images
                            : [selectedProduct.image_url];
                          setPhotoIndex((photoIndex + 1) % imgs.length);
                        }}
                      >
                        <Text style={s.galleryBtnText}>›</Text>
                      </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                      {(selectedProduct.images?.length
                        ? selectedProduct.images
                        : [selectedProduct.image_url]
                      ).map((uri, index) => (
                        <TouchableOpacity
                          key={`${uri}-${index}`}
                          onPress={() => setPhotoIndex(index)}
                          style={[s.thumb, photoIndex === index && s.thumbActive]}
                        >
                          <Image source={{ uri }} style={s.thumbImg} />
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </>
                )}

                <View style={s.detailCard}>
                  <Text style={s.detailCategory}>{selectedProduct.category}</Text>
                  <Text style={s.detailName}>{selectedProduct.name}</Text>
                  <Text style={s.detailPrice}>{money(selectedProduct.price)}</Text>

                  <View style={s.divider} />

                  <Text style={s.detailLabel}>Vendeur</Text>
                  <Text style={s.detailDesc}>
                    {selectedProduct.seller_name || 'Vendeur RAS MARKET'}
                  </Text>

                  <ScaleButton
                    style={s.outlineButton}
                    onPress={() => openSellerShop(selectedProduct)}
                  >
                    <Text style={s.outlineButtonText}>🏪 Voir la boutique du vendeur</Text>
                  </ScaleButton>

                  <View style={s.divider} />

                  <Text style={s.detailLabel}>Description</Text>
                  <Text style={s.detailDesc}>
                    {selectedProduct.description?.trim()
                      ? selectedProduct.description
                      : 'Aucune description disponible.'}
                  </Text>

                  <ScaleButton
                    style={s.primaryButton}
                    onPress={() => addToCart(selectedProduct)}
                  >
                    <Text style={s.primaryButtonText}>🛒 Ajouter au panier</Text>
                  </ScaleButton>
                </View>
              </>
            )}
          </ScrollView>
        )}

        {/* BOUTIQUE INDIVIDUELLE DU VENDEUR */}
        {page === 'SellerShop' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            contentContainerStyle={{ paddingBottom: 30 }}
          >
            <TouchableOpacity
              style={s.backRow}
              onPress={() => {
                if (selectedProduct) setPage('Details');
                else setPage('Boutique');
              }}
            >
              <Text style={s.backText}>← Retour</Text>
            </TouchableOpacity>

            {!selectedSeller ? (
              <View style={s.centered}>
                <Text style={s.empty}>Boutique introuvable.</Text>
                <ScaleButton style={s.primaryButton} onPress={() => setPage('Boutique')}>
                  <Text style={s.primaryButtonText}>Retour à la boutique</Text>
                </ScaleButton>
              </View>
            ) : (
              <>
                {/* En-tête de la boutique */}
                <View style={s.shopBanner}>
                  <View style={s.shopAvatar}>
                    <Text style={{ fontSize: 42 }}>🏪</Text>
                  </View>
                  <Text style={s.shopName}>{selectedSeller.name}</Text>
                  <Text style={s.shopSubtitle}>Boutique vendeuse sur RAS MARKET</Text>
                  <View style={[s.roleBadge, { backgroundColor: C.light }]}>
                    <Text style={s.roleBadgeText}>Vendeur RAS MARKET</Text>
                  </View>
                </View>

                {/* Statistiques de la boutique */}
                <View style={s.shopStats}>
                  <View>
                    <Text style={s.shopStatValue}>{sellerShopProducts.length}</Text>
                    <Text style={s.shopStatLabel}>Articles</Text>
                  </View>
                  <View>
                    <Text style={s.shopStatValue}>
                      {sellerReviews.length > 0 ? `★ ${averageSellerRating}` : '—'}
                    </Text>
                    <Text style={s.shopStatLabel}>
                      {sellerReviews.length} avis
                    </Text>
                  </View>
                  <View>
                    <Text style={s.shopStatValue}>—</Text>
                    <Text style={s.shopStatLabel}>Vues</Text>
                  </View>
                </View>

                {/* Contact WhatsApp */}
                <ScaleButton
                  style={s.whatsappBtn}
                  onPress={contactSellerWhatsApp}
                >
                  <Text style={s.whatsappBtnText}>🟢 Contacter ce vendeur sur WhatsApp</Text>
                </ScaleButton>

                {/* Onglets de la boutique */}
                <View style={s.shopTabs}>
                  {['Produits', 'Avis', 'À propos'].map((tab) => (
                    <TouchableOpacity
                      key={tab}
                      style={[
                        s.shopTab,
                        sellerShopTab === tab && s.shopTabActive,
                      ]}
                      onPress={() => setSellerShopTab(tab)}
                    >
                      <Text
                        style={[
                          s.shopTabText,
                          sellerShopTab === tab && s.shopTabTextActive,
                        ]}
                      >
                        {tab}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {sellerShopTab === 'Produits' && (
                  <>
                    <Text style={s.sectionTitle}>Les articles de cette boutique</Text>
                    {sellerShopProducts.length > 0 ? (
                      <View style={s.grid}>
                        {sellerShopProducts.map((item, index) => {
                          const cover = item.images?.[0] || item.image_url;
                          return (
                            <FadeInView
                              key={item.id}
                              delay={index * 40}
                              style={s.card}
                            >
                              <TouchableOpacity
                                activeOpacity={0.9}
                                onPress={() => openProductDetails(item)}
                              >
                                <View style={s.cardImageWrap}>
                                  {cover ? (
                                    <Image
                                      source={{ uri: cover }}
                                      style={s.cardImage}
                                      resizeMode="cover"
                                    />
                                  ) : (
                                    <Text style={s.cardEmoji}>{item.emoji || '👕'}</Text>
                                  )}
                                </View>
                                <Text style={s.cardName} numberOfLines={2}>
                                  {item.name}
                                </Text>
                                <Text style={s.cardPrice}>{money(item.price)}</Text>
                                <Text style={s.cardLink}>Voir les détails →</Text>
                              </TouchableOpacity>
                              <ScaleButton
                                style={s.cardAdd}
                                onPress={() => addToCart(item)}
                              >
                                <Text style={s.cardAddText}>Ajouter</Text>
                              </ScaleButton>
                            </FadeInView>
                          );
                        })}
                      </View>
                    ) : (
                      <Text style={s.empty}>
                        Ce vendeur n'a pas encore publié d'article.
                      </Text>
                    )}
                  </>
                )}

                {/* ONGLET AVIS : NOTATION ET COMMENTAIRES */}
                {sellerShopTab === 'Avis' && (
                  <View>
                    <View style={s.infoCard}>
                      <Text style={s.infoTitle}>⭐ Avis des clients</Text>
                      <Text style={s.infoText}>
                        {sellerReviews.length > 0
                          ? `Note moyenne : ${averageSellerRating}/5 (${sellerReviews.length} avis)`
                          : 'Cette boutique n’a pas encore reçu d’avis.'}
                      </Text>
                    </View>

                    {/* Formulaire pour donner ou modifier un avis */}
                    <View style={s.infoCard}>
                      <Text style={s.infoTitle}>
                        {mySellerReview ? 'Modifier mon avis' : 'Donner mon avis'}
                      </Text>

                      {!user ? (
                        <>
                          <Text style={s.infoText}>
                            Connecte-toi à ton compte client pour noter ce vendeur.
                          </Text>
                          <ScaleButton
                            style={s.primaryButton}
                            onPress={() => setPage('Compte')}
                          >
                            <Text style={s.primaryButtonText}>Se connecter</Text>
                          </ScaleButton>
                        </>
                      ) : userRole !== 'client' ? (
                        <Text style={s.infoText}>
                          Seuls les comptes clients peuvent laisser un avis.
                        </Text>
                      ) : String(selectedSeller.id) === String(user.id) ? (
                        <Text style={s.infoText}>
                          Tu ne peux pas noter ta propre boutique.
                        </Text>
                      ) : (
                        <>
                          <Text style={s.infoText}>
                            Choisis une note sur 5 étoiles :
                          </Text>

                          <View style={{ flexDirection: 'row', marginVertical: 12 }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <TouchableOpacity
                                key={star}
                                onPress={() => setReviewRating(star)}
                                style={{ paddingHorizontal: 5 }}
                              >
                                <Text
                                  style={{
                                    fontSize: 34,
                                    color: star <= reviewRating ? '#F5B301' : C.muted,
                                  }}
                                >
                                  ★
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>

                          <TextInput
                            style={[s.input, s.textArea]}
                            placeholder="Écris ton commentaire (facultatif)..."
                            placeholderTextColor={C.muted}
                            value={reviewComment}
                            onChangeText={setReviewComment}
                            multiline
                            maxLength={1000}
                            textAlignVertical="top"
                            blurOnSubmit={false}
                          />

                          <Text style={s.hint}>
                            {reviewComment.length}/1000 caractères
                          </Text>

                          <ScaleButton
                            style={[
                              s.primaryButton,
                              reviewSubmitting && { opacity: 0.65 },
                            ]}
                            onPress={submitSellerReview}
                            disabled={reviewSubmitting}
                          >
                            {reviewSubmitting ? (
                              <ActivityIndicator color={isDark ? '#1A1612' : '#FFF'} />
                            ) : (
                              <Text style={s.primaryButtonText}>
                                {mySellerReview ? 'Mettre à jour mon avis' : 'Publier mon avis'}
                              </Text>
                            )}
                          </ScaleButton>

                          {mySellerReview && (
                            <Text style={s.hint}>
                              Tu as déjà donné ton avis. Tu peux le modifier ici.
                            </Text>
                          )}
                        </>
                      )}
                    </View>

                    {/* Liste des avis enregistrés */}
                    <Text style={s.sectionTitle}>Tous les avis</Text>

                    {reviewsLoading ? (
                      <View style={{ padding: 20, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color={C.brown} />
                        <Text style={s.hint}>Chargement des avis...</Text>
                      </View>
                    ) : sellerReviews.length === 0 ? (
                      <Text style={s.empty}>
                        Aucun avis pour le moment. Sois le premier à donner ton avis !
                      </Text>
                    ) : (
                      sellerReviews.map((review) => (
                        <View key={review.id} style={s.infoCard}>
                          <Text style={s.infoTitle}>
                            {review.client_name || 'Client RAS MARKET'}
                          </Text>

                          <Text
                            style={{
                              color: '#F5B301',
                              fontSize: 21,
                              marginBottom: 8,
                            }}
                          >
                            {'★'.repeat(Number(review.rating) || 0)}
                            {'☆'.repeat(5 - (Number(review.rating) || 0))}
                          </Text>

                          {review.comment ? (
                            <Text style={s.infoText}>{review.comment}</Text>
                          ) : (
                            <Text style={s.hint}>Aucun commentaire.</Text>
                          )}

                          <View style={s.divider} />

                          <Text style={s.hint}>
                            {review.created_at
                              ? new Date(review.created_at).toLocaleDateString('fr-FR')
                              : ''}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>
                )}

                {sellerShopTab === 'À propos' && (
                  <View style={s.infoCard}>
                    <Text style={s.infoTitle}>À propos du vendeur</Text>
                    <Text style={s.infoText}>
                      {selectedSeller.name} propose ses articles sur RAS MARKET.
                    </Text>
                    <Text style={s.infoText}>
                      Contact : {selectedSeller.phone || 'Numéro non renseigné'}
                    </Text>
                    <Text style={s.infoText}>
                      Nombre d'articles publiés : {sellerShopProducts.length}
                    </Text>
                  </View>
                )}
              </>
            )}
          </ScrollView>
        )}
      </View>

     {/* BARRE DE NAVIGATION */}
<View style={[s.tabBar, { paddingVertical: 3 }]}>
  {[
    ['Accueil', '🏠'],
    ['Boutique', '🛍️'],
    ['Panier', '🛒'],
    ['Compte', '👤'],
    ['Vendeur', '🏪'],
  ].map(([name, emoji]) => (
    <TouchableOpacity
      key={name}
      style={[s.tabItem, { paddingVertical: 2 }]}
      onPress={() => setPage(name)}
      activeOpacity={0.8}
    >
      <Text style={{ fontSize: 7 }}>{emoji}</Text>
      <Text
        style={[
          s.tabLabel,
          page === name && s.tabLabelActive,
          { fontSize: 9 },
        ]}
      >
        {name}
      </Text>
    </TouchableOpacity>
  ))}
</View>
    </SafeAreaView>
  );
}
