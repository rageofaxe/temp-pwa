<script lang="ts">
	import { onMount } from 'svelte';
	import { geoLocationStore } from '$lib/stores/geolocation.svelte';
	
	let { data } = $props();
	
	let isRegistered = $state(false);
	
	onMount(async () => {
		// Register service worker
		if ('serviceWorker' in navigator) {
			try {
				const registration = await navigator.serviceWorker.register('/sw.js');
				console.log('Service Worker registered:', registration);
				isRegistered = true;
			} catch (err) {
				console.error('Service Worker registration failed:', err);
			}
		}
	});
	
	function formatDate(timestamp: number): string {
		return new Date(timestamp).toLocaleString();
	}
	
	function formatCoord(value: number, decimals: number = 6): string {
		return value.toFixed(decimals);
	}
</script>

<svelte:head>
	<title>Geo PWA - Location Tracker</title>
	<meta name="description" content="Track your geolocation in the background" />
</svelte:head>

<main class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
	<div class="max-w-4xl mx-auto">
		<!-- Header -->
		<header class="text-center mb-8">
			<h1 class="text-4xl font-bold text-gray-800 mb-2">📍 Geo PWA</h1>
			<p class="text-gray-600">Track your location in the background</p>
			{#if isRegistered}
				<span class="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
					✓ PWA Ready
				</span>
			{/if}
		</header>

		<!-- Status Card -->
		<section class="bg-white rounded-2xl shadow-lg p-6 mb-6">
			<div class="flex items-center justify-between mb-4">
				<h2 class="text-xl font-semibold text-gray-700">Tracking Status</h2>
				<div class="flex items-center gap-2">
					{#if geoLocationStore.isTracking}
						<span class="relative flex h-3 w-3">
							<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
							<span class="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
						</span>
						<span class="text-green-600 font-medium">Active</span>
					{:else}
						<span class="h-3 w-3 rounded-full bg-gray-300"></span>
						<span class="text-gray-500">Inactive</span>
					{/if}
				</div>
			</div>

			{#if geoLocationStore.error}
				<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
					{geoLocationStore.error}
				</div>
			{/if}

			<!-- Current Location -->
			{#if geoLocationStore.currentLocation}
				<div class="bg-blue-50 rounded-xl p-4 mb-4">
					<h3 class="text-sm font-medium text-blue-800 mb-2">Current Location</h3>
					<div class="grid grid-cols-2 gap-4 text-sm">
						<div>
							<span class="text-gray-500">Latitude:</span>
							<span class="font-mono text-gray-800 ml-1">
								{formatCoord(geoLocationStore.currentLocation.latitude)}
							</span>
						</div>
						<div>
							<span class="text-gray-500">Longitude:</span>
							<span class="font-mono text-gray-800 ml-1">
								{formatCoord(geoLocationStore.currentLocation.longitude)}
							</span>
						</div>
						<div>
							<span class="text-gray-500">Accuracy:</span>
							<span class="text-gray-800 ml-1">
								{Math.round(geoLocationStore.currentLocation.accuracy)}m
							</span>
						</div>
						<div>
							<span class="text-gray-500">Time:</span>
							<span class="text-gray-800 ml-1">
								{formatDate(geoLocationStore.currentLocation.timestamp)}
							</span>
						</div>
					</div>
				</div>
			{/if}

			<!-- Controls -->
			<div class="flex gap-3">
				{#if !geoLocationStore.isTracking}
					<button
						onclick={() => geoLocationStore.startTracking()}
						class="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-6 rounded-xl transition-colors"
					>
						▶ Start Tracking
					</button>
				{:else}
					<button
						onclick={() => geoLocationStore.stopTracking()}
						class="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-6 rounded-xl transition-colors"
					>
						⏹ Stop Tracking
					</button>
				{/if}
				<button
					onclick={() => geoLocationStore.clearHistory()}
					class="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-3 px-6 rounded-xl transition-colors"
				>
					🗑 Clear
				</button>
			</div>
		</section>

		<!-- Location History -->
		<section class="bg-white rounded-2xl shadow-lg p-6">
			<div class="flex items-center justify-between mb-4">
				<h2 class="text-xl font-semibold text-gray-700">Location History</h2>
				<span class="text-sm text-gray-500">
					{geoLocationStore.locations.length} locations saved
				</span>
			</div>

			{#if geoLocationStore.locations.length === 0}
				<div class="text-center py-12 text-gray-400">
					<div class="text-5xl mb-3">🗺️</div>
					<p>No locations recorded yet.</p>
					<p class="text-sm">Start tracking to record your location.</p>
				</div>
			{:else}
				<div class="space-y-2 max-h-96 overflow-y-auto">
					{#each geoLocationStore.locations as location, index}
						<div
							class="flex items-center justify-between p-3 rounded-lg
								{index === 0 ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}"
						>
							<div class="flex items-center gap-3">
								<span class="text-lg">
									{#if index === 0}📍{:else}📌{/if}
								</span>
								<div>
									<div class="font-mono text-sm">
										{formatCoord(location.latitude)}, {formatCoord(location.longitude)}
									</div>
									<div class="text-xs text-gray-500">
										±{Math.round(location.accuracy)}m
									</div>
								</div>
							</div>
							<div class="text-right">
								<div class="text-xs text-gray-500">
									{formatDate(location.timestamp)}
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		<!-- Footer -->
		<footer class="text-center mt-8 text-sm text-gray-500">
			<p>Install this app for background location tracking</p>
			<p class="mt-1">Data is stored locally on your device</p>
		</footer>
	</div>
</main>
