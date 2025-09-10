import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar
} from 'react-native';
import { BlurView } from 'expo-blur';

import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { useAuth } from '../context/AuthProvider';
import { useTheme } from '../context/ThemeProvider';
import { useLogout } from '../Auth/useLogout';
import axios from 'axios';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const Home = () => {const { user } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { logout, loading: logoutLoading } = useLogout();
  const dynamicStyles = createStyles(theme);

  // Navigation state
  const [activeTab, setActiveTab] = useState('home');
  
  // Photos and search state
  const [photos, setPhotos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [hasInitialLoad, setHasInitialLoad] = useState(false);
  
  // Modal states
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Animation values
  const searchModalAnim = useState(new Animated.Value(0))[0];
  const imageModalAnim = useState(new Animated.Value(0))[0];
  
  // Ref to track category selection
  const categorySelectionRef = useRef(false);

  const ACCESS_KEY = '7cKJP7ad7rZRrIsUVIiYrwYIK-dGOzT1Ci9aka4lsUQ';

  // Categories data
  const categories = [
    { id: 'nature', name: 'Nature', icon: 'leaf-outline', color: '#22c55e' },
    { id: 'abstract', name: 'Abstract', icon: 'color-palette-outline', color: '#8b5cf6' },
    { id: 'minimal', name: 'Minimal', icon: 'square-outline', color: '#64748b' },
    { id: 'dark', name: 'Dark', icon: 'moon-outline', color: '#1e293b' },
    { id: 'gradient', name: 'Gradient', icon: 'rainbow-outline', color: '#f59e0b' },
    { id: 'texture', name: 'Texture', icon: 'grid-outline', color: '#ef4444' },
  ];

  // Initial load effect - only runs once when component mounts
  useEffect(() => {
    if (!hasInitialLoad) {
      fetchPhotos();
      setHasInitialLoad(true);
    }
  }, [hasInitialLoad]);

  // Handle tab changes - don't interfere with category selection
  useEffect(() => {
    // Only fetch photos if we're switching to home and don't have a category selected
    if (activeTab === 'home' && !currentCategory && hasInitialLoad && !categorySelectionRef.current) {
      // Only refetch if we don't have photos already
      if (photos.length === 0) {
        fetchPhotos();
      }
    }
    
    // Reset the category selection flag after a brief delay
    if (categorySelectionRef.current) {
      const timeout = setTimeout(() => {
        categorySelectionRef.current = false;
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [activeTab, currentCategory, hasInitialLoad, photos.length]);

  const fetchPhotos = async (query = '') => {
    try {
      setLoading(true);
      const endpoint = query ? 'https://api.unsplash.com/search/photos' : 'https://api.unsplash.com/photos';
      const params = query 
        ? { query, per_page: 30, orientation: 'portrait' }
        : { per_page: 30, orientation: 'portrait' };
        
      const response = await axios.get(endpoint, {
        params,
        headers: { Authorization: `Client-ID ${ACCESS_KEY}` },
      });
      
      const results = query ? response.data.results : response.data;
      
      if (query) {
        setSearchResults(results);
      } else {
        setPhotos(results);
        setCurrentCategory(null);
      }
    } catch (error) {
      console.error('Error fetching photos:', error);
      Alert.alert('Error', 'Failed to fetch images. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryPhotos = async (category) => {
    try {
      setLoading(true);
      console.log('Fetching category:', category);
      
      // Set the flag to indicate we're doing a category selection
      categorySelectionRef.current = true;
      
      const response = await axios.get('https://api.unsplash.com/search/photos', {
        params: { 
          query: category, 
          per_page: 30, 
          orientation: 'portrait' 
        },
        headers: { Authorization: `Client-ID ${ACCESS_KEY}` },
      });
      
      console.log('Category response:', response.data.results.length, 'photos');
      setPhotos(response.data.results);
      setCurrentCategory(category);
      
      // Small delay to ensure state is set before navigation
      setTimeout(() => {
        setActiveTab('home');
      }, 50);
      
    } catch (error) {
      console.error('Error fetching category photos:', error);
      Alert.alert('Error', 'Failed to fetch category images. Please try again.');
      categorySelectionRef.current = false;
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.length > 2) {
      fetchPhotos(text);
    } else {
      setSearchResults([]);
    }
  };

  const openSearchModal = () => {
    setSearchModalVisible(true);
    Animated.timing(searchModalAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeSearchModal = () => {
    Animated.timing(searchModalAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSearchModalVisible(false);
      setSearchQuery('');
      setSearchResults([]);
    });
  };

  const openImageModal = (image) => {
    console.log('Opening image modal for:', image.id);
    setSelectedImage(image);
    setImageModalVisible(true);
    Animated.timing(imageModalAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeImageModal = () => {
    Animated.timing(imageModalAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setImageModalVisible(false);
      setSelectedImage(null);
    });
  };

  const downloadImage = async () => {
    if (!selectedImage) return;
    
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to save images');
        return;
      }

      Alert.alert('Downloading...', 'Image is being saved to your gallery');
      
      const fileUri = FileSystem.documentDirectory + `wallpaper_${selectedImage.id}.jpg`;
      const downloadResult = await FileSystem.downloadAsync(
        selectedImage.urls.regular,
        fileUri
      );

      if (downloadResult.status === 200) {
        await MediaLibrary.saveToLibraryAsync(downloadResult.uri);
        Alert.alert('Success!', 'Image saved to gallery');
        closeImageModal();
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to download image');
    }
  };

  const goBackToFeatured = () => {
    setCurrentCategory(null);
    categorySelectionRef.current = false;
    fetchPhotos();
  };

  const handleTabPress = (tab) => {
    // If switching away from home, clear current category
    if (activeTab === 'home' && tab !== 'home' && currentCategory) {
      setCurrentCategory(null);
      categorySelectionRef.current = false;
    }
    setActiveTab(tab);
  };

  const maskEmail = (email) => {
    if (!email) return '';
    const [local, domain] = email.split('@');
    if (local.length > 5) return local.slice(0, 5) + '*****' + '@' + domain;
    return email;
  };

  const renderPhoto = ({ item }) => (
    <TouchableOpacity 
      onPress={() => openImageModal(item)} 
      style={dynamicStyles.photoContainer}
      activeOpacity={0.8}
    >
      <Image 
        source={{ uri: item.urls.small }} 
        style={dynamicStyles.photo}
        resizeMode="cover"
      />
      <View style={dynamicStyles.photoOverlay}>
        <Text style={dynamicStyles.photoAuthor}>by {item.user.name}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={[dynamicStyles.categoryCard, { borderColor: item.color }]}
      onPress={() => fetchCategoryPhotos(item.id)}
      activeOpacity={0.8}
    >
      <View style={[dynamicStyles.categoryIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon} size={32} color={item.color} />
      </View>
      <Text style={dynamicStyles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );
  const renderHomeContent = () => (
    <>
      <View style={dynamicStyles.header}>
        <Image
          source={isDark ? require('../../assets/logolight.png') : require('../../assets/logodark.png')}
          style={dynamicStyles.logo}
        />
        <View style={dynamicStyles.userInfoContainer}>
          <Text style={dynamicStyles.welcomeText}>Welcome back!</Text>
          <Text style={dynamicStyles.userNameText}>
            {user?.user_metadata?.full_name || 'User'}
          </Text>
        </View>
        <TouchableOpacity onPress={openSearchModal} style={dynamicStyles.searchButton}>
          <Ionicons name="search" size={24} color={theme.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={dynamicStyles.sectionHeader}>
        <View style={dynamicStyles.sectionTitleContainer}>
          <Text style={dynamicStyles.sectionTitle}>
            {currentCategory ? `${currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)} Wallpapers` : 'Featured Wallpapers'}
          </Text>
          {currentCategory && (
            <TouchableOpacity onPress={goBackToFeatured} style={dynamicStyles.backButton}>
              <Ionicons name="arrow-back" size={16} color={theme.purple[500]} />
              <Text style={dynamicStyles.backButtonText}>Featured</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={dynamicStyles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.purple[500]} />
          <Text style={dynamicStyles.loadingText}>Loading amazing wallpapers...</Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => item.id}
          renderItem={renderPhoto}
          numColumns={2}
          columnWrapperStyle={dynamicStyles.row}
          contentContainerStyle={dynamicStyles.photosList}
          showsVerticalScrollIndicator={false}
          key={`photos-${photos.length}`} // Force re-render when photos change
        />
      )}
    </>
  );

  const renderCategoriesContent = () => (
    <>
      <View style={dynamicStyles.categoriesHeader}>
        <Text style={dynamicStyles.pageTitle}>Categories</Text>
        <Text style={dynamicStyles.pageSubtitle}>Explore different styles</Text>
      </View>
      
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        numColumns={2}
        columnWrapperStyle={dynamicStyles.row}
        contentContainerStyle={dynamicStyles.categoriesList}
        showsVerticalScrollIndicator={false}
      />
    </>
  );

  const renderSettingsContent = () => (
    <View style={dynamicStyles.settingsContainer}>
      <View style={dynamicStyles.profileSection}>
        <View style={dynamicStyles.profileImageContainer}>
          <Ionicons name="person" size={40} color={theme.purple[500]} />
        </View>
        
        <View style={dynamicStyles.profileInfo}>
          <Text style={dynamicStyles.profileName}>
            {user?.user_metadata?.full_name || 'User'}
          </Text>
          <Text style={dynamicStyles.profileEmail}>
            {maskEmail(user?.email)}
          </Text>
        </View>
      </View>

      <View style={dynamicStyles.settingsOptions}>
        <TouchableOpacity style={dynamicStyles.settingItem} onPress={toggleTheme}>
          <View style={dynamicStyles.settingLeft}>
            <Ionicons 
              name={isDark ? "sunny" : "moon"} 
              size={24} 
              color={theme.purple[500]} 
            />
            <Text style={dynamicStyles.settingText}>
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.text.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={dynamicStyles.settingItem}>
          <View style={dynamicStyles.settingLeft}>
            <Ionicons name="star-outline" size={24} color={theme.purple[500]} />
            <Text style={dynamicStyles.settingText}>Rate App</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.text.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={dynamicStyles.settingItem}>
          <View style={dynamicStyles.settingLeft}>
            <Ionicons name="help-circle-outline" size={24} color={theme.purple[500]} />
            <Text style={dynamicStyles.settingText}>Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.text.muted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={dynamicStyles.logoutButton}
        onPress={logout}
        disabled={logoutLoading}
      >
        {logoutLoading ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : (
          <>
            <Ionicons name="log-out-outline" size={24} color="#ffffff" />
            <Text style={dynamicStyles.logoutText}>Logout</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return renderHomeContent();
      case 'categories':
        return renderCategoriesContent();
      case 'settings':
        return renderSettingsContent();
      default:
        return renderHomeContent();
    }
  };

  return (
    <SafeAreaView style={dynamicStyles.container}>
<StatusBar
  barStyle={isDark ? "light-content" : "dark-content"} // 👈 white in dark, black in light
  backgroundColor={isDark ? theme.background.primary : "#fff"}
  translucent={false}
/>

      
      {renderContent()}

      {/* Bottom Navigation */}
      <BlurView intensity={80} tint={isDark ? 'dark' : 'light'} style={dynamicStyles.bottomNav}>
        <TouchableOpacity
          style={[dynamicStyles.navItem, activeTab === 'home' && dynamicStyles.activeNavItem]}
          onPress={() => setActiveTab('home')}
        >
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={24}
            color={activeTab === 'home' ? theme.purple[500] : theme.text.muted}
          />
          <Text style={[
            dynamicStyles.navText,
            { color: activeTab === 'home' ? theme.purple[500] : theme.text.muted }
          ]}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[dynamicStyles.navItem, activeTab === 'categories' && dynamicStyles.activeNavItem]}
          onPress={() => setActiveTab('categories')}
        >
          <Ionicons
            name={activeTab === 'categories' ? 'apps' : 'apps-outline'}
            size={24}
            color={activeTab === 'categories' ? theme.purple[500] : theme.text.muted}
          />
          <Text style={[
            dynamicStyles.navText,
            { color: activeTab === 'categories' ? theme.purple[500] : theme.text.muted }
          ]}>
            Categories
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[dynamicStyles.navItem, activeTab === 'settings' && dynamicStyles.activeNavItem]}
          onPress={() => setActiveTab('settings')}
        >
          <Ionicons
            name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
            size={24}
            color={activeTab === 'settings' ? theme.purple[500] : theme.text.muted}
          />
          <Text style={[
            dynamicStyles.navText,
            { color: activeTab === 'settings' ? theme.purple[500] : theme.text.muted }
          ]}>
            Settings
          </Text>
        </TouchableOpacity>
      </BlurView>

      {/* Search Modal */}
      <Modal
        visible={searchModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeSearchModal}
        statusBarTranslucent={true}
      >
        <Animated.View
          style={[
            dynamicStyles.modalOverlay,
            {
              opacity: searchModalAnim,
            },
          ]}
        >
          <Animated.View
            style={[
              dynamicStyles.searchModal,
              {
                transform: [
                  {
                    translateY: searchModalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-screenHeight, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <BlurView intensity={100} tint={isDark ? 'dark' : 'light'} style={dynamicStyles.searchContainer}>
              <View style={dynamicStyles.searchHeader}>
                <TouchableOpacity onPress={closeSearchModal}>
                  <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
                </TouchableOpacity>
                <Text style={dynamicStyles.searchTitle}>Search Wallpapers</Text>
                <View style={{ width: 24 }} />
              </View>

              <View style={dynamicStyles.searchInputContainer}>
                <Ionicons name="search" size={20} color={theme.text.muted} />
                <TextInput
                  style={dynamicStyles.searchInput}
                  placeholder="Search for wallpapers..."
                  placeholderTextColor={theme.text.placeholder}
                  value={searchQuery}
                  onChangeText={handleSearch}
                  autoFocus
                />
              </View>

              {searchResults.length > 0 && (
                <FlatList
                  data={searchResults}
                  keyExtractor={(item) => `search-${item.id}`}
                  renderItem={renderPhoto}
                  numColumns={2}
                  columnWrapperStyle={dynamicStyles.row}
                  contentContainerStyle={dynamicStyles.searchResults}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </BlurView>
          </Animated.View>
        </Animated.View>
      </Modal>

      {/* Image Modal */}
      <Modal
        visible={imageModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeImageModal}
        statusBarTranslucent={true}
      >
        <Animated.View
          style={[
            dynamicStyles.modalOverlay,
            {
              opacity: imageModalAnim,
            },
          ]}
        >
          <Animated.View
            style={[
              dynamicStyles.imageModal,
              {
                transform: [
                  {
                    scale: imageModalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.5, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            {selectedImage && (
              <>
                <Image
                  source={{ uri: selectedImage.urls.regular }}
                  style={dynamicStyles.modalImage}
                  resizeMode="cover"
                />
                
                <BlurView intensity={80} tint={isDark ? 'dark' : 'light'} style={dynamicStyles.imageModalActions}>
                  <TouchableOpacity
                    style={dynamicStyles.modalButton}
                    onPress={downloadImage}
                  >
                    <Ionicons name="download-outline" size={24} color={theme.purple[500]} />
                    <Text style={dynamicStyles.modalButtonText}>Download</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={dynamicStyles.modalButton}
                    onPress={closeImageModal}
                  >
                    <Ionicons name="close-outline" size={24} color={theme.text.muted} />
                    <Text style={[dynamicStyles.modalButtonText, { color: theme.text.muted }]}>
                      Close
                    </Text>
                  </TouchableOpacity>
                </BlurView>
              </>
            )}
          </Animated.View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
};

export default Home;

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
    
        ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      },
      android: {
    paddingTop:30,
      },
  }),
},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 16,
    
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    padding:2,
    backgroundColor: theme.background.secondary,
  },
  userInfoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  welcomeText: {
    fontSize: 14,
    color: theme.text.muted,
    fontWeight: '400',
  },
  userNameText: {
    fontSize: 18,
    color: theme.text.primary,
    fontWeight: '600',
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 24,
    color: theme.text.primary,
    fontWeight: '700',
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.purple[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  backButtonText: {
    color: theme.purple[500],
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  photosList: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  photoContainer: {
    width: (screenWidth - 40) / 2,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.background.secondary,
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  photo: {
    width: '100%',
    height: Platform.OS === 'ios' ? 240 : 220,
    backgroundColor: theme.background.secondary,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  photoAuthor: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.text.muted,
    textAlign: 'center',
  },
  // Categories styles
  categoriesHeader: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 24,
  },
  pageTitle: {
    fontSize: 32,
    color: theme.text.primary,
    fontWeight: '800',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 16,
    color: theme.text.muted,
    fontWeight: '400',
  },
  categoriesList: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  categoryCard: {
    width: (screenWidth - 40) / 2,
    marginBottom: 16,
    padding: 20,
    backgroundColor: theme.background.card,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    color: theme.text.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Settings styles
  settingsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  profileImageContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.purple[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    color: theme.text.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: theme.text.muted,
  },
  settingsOptions: {
    backgroundColor: theme.background.card,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 32,
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.background.overlay,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    color: theme.text.primary,
    fontWeight: '500',
    marginLeft: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginTop: 'auto',
    marginBottom: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#ef4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Bottom navigation styles
  bottomNav: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    height: 68,
    borderRadius: 54,
    paddingHorizontal: 8,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  navItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 8,
  },
  activeNavItem: {
    backgroundColor: theme.purple[100],
    borderRadius:54,
  },
  navText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  searchModal: {
    flex: 1,
  },
  searchContainer: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchTitle: {
    flex: 1,
    fontSize: 20,
    color: theme.text.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.input.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.input.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: theme.text.primary,
    paddingVertical: Platform.OS === 'android' ? 0 : 4,
  },
  searchResults: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  imageModal: {
    flex: 1,
    justifyContent: 'center',
    margin: 20,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: theme.background.card,
  },
  modalImage: {
    width: '100%',
    height: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  imageModalActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 20 : 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  modalButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 8,
    borderRadius: 16,
    backgroundColor: theme.background.overlay,
  },
  modalButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: theme.purple[500],
  },
});