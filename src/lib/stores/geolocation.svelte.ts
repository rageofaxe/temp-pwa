// Geolocation types
export interface GeoLocation {
	latitude: number;
	longitude: number;
	accuracy: number;
	timestamp: number;
	altitude?: number | null;
	altitudeAccuracy?: number | null;
	heading?: number | null;
	speed?: number | null;
}

export interface GeoLocationStore {
	locations: GeoLocation[];
	currentLocation: GeoLocation | null;
	isTracking: boolean;
	error: string | null;
}

const STORAGE_KEY = 'geo-pwa-locations';
const MAX_LOCATIONS = 100;

// Load locations from localStorage
function loadLocations(): GeoLocation[] {
	if (typeof window === 'undefined') return [];
	
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored) {
			return JSON.parse(stored);
		}
	} catch (e) {
		console.error('Failed to load locations from localStorage:', e);
	}
	return [];
}

// Save locations to localStorage
function saveLocations(locations: GeoLocation[]): void {
	if (typeof window === 'undefined') return;
	
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
	} catch (e) {
		console.error('Failed to save locations to localStorage:', e);
	}
}

// Create reactive geolocation store
function createGeoLocationStore() {
	let locations = $state<GeoLocation[]>([]);
	let currentLocation = $state<GeoLocation | null>(null);
	let isTracking = $state(false);
	let error = $state<string | null>(null);
	let watchId: number | null = null;

	// Initialize from localStorage on client
	if (typeof window !== 'undefined') {
		locations = loadLocations();
	}

	function addLocation(location: GeoLocation): void {
		locations = [location, ...locations].slice(0, MAX_LOCATIONS);
		currentLocation = location;
		saveLocations(locations);
	}

	function startTracking(): void {
		if (!navigator.geolocation) {
			error = 'Geolocation is not supported by your browser';
			return;
		}

		if (isTracking) return;

		error = null;
		isTracking = true;

		// Get initial position
		navigator.geolocation.getCurrentPosition(
			(position) => {
				addLocation({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
					accuracy: position.coords.accuracy,
					timestamp: position.timestamp,
					altitude: position.coords.altitude,
					altitudeAccuracy: position.coords.altitudeAccuracy,
					heading: position.coords.heading,
					speed: position.coords.speed
				});
			},
			(err) => {
				error = `Error getting location: ${err.message}`;
				isTracking = false;
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 0
			}
		);

		// Watch for position changes
		watchId = navigator.geolocation.watchPosition(
			(position) => {
				addLocation({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
					accuracy: position.coords.accuracy,
					timestamp: position.timestamp,
					altitude: position.coords.altitude,
					altitudeAccuracy: position.coords.altitudeAccuracy,
					heading: position.coords.heading,
					speed: position.coords.speed
				});
			},
			(err) => {
				error = `Error watching location: ${err.message}`;
			},
			{
				enableHighAccuracy: true,
				timeout: 30000,
				maximumAge: 10000
			}
		);
	}

	function stopTracking(): void {
		if (watchId !== null) {
			navigator.geolocation.clearWatch(watchId);
			watchId = null;
		}
		isTracking = false;
	}

	function clearHistory(): void {
		locations = [];
		currentLocation = null;
		saveLocations([]);
	}

	return {
		get locations() { return locations; },
		get currentLocation() { return currentLocation; },
		get isTracking() { return isTracking; },
		get error() { return error; },
		startTracking,
		stopTracking,
		clearHistory
	};
}

export const geoLocationStore = createGeoLocationStore();
