import api from './api';
import { MarkdownFileDTO } from '@/types/dtos';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import { Platform } from 'react-native';

export const legalService = {
    /**
     * Attempts to fetch the Markdown document from the backend.
     * If the backend errors or is unavailable, falls back to local placeholders.
     */
    getDocument: async (documentType: string): Promise<MarkdownFileDTO> => {
        try {
            const response = await api.get<MarkdownFileDTO>(`/api/documents/${documentType}`);
            return response.data;
        } catch (error) {
            console.warn(`Failed to fetch legal document from backend. Falling back to local placeholder for ${documentType}`);
            return getLocalFallbackDocument(documentType);
        }
    },
};

/**
     * Fallback for loading static local files until the API is fully rolled out.
     */
async function getLocalFallbackDocument(documentType: string): Promise<MarkdownFileDTO> {
    let moduleRef;
    let fallbackTitle = 'Document';

    if (documentType === 'privacy-policy') {
        moduleRef = require('../../assets/legal/PP.md');
        fallbackTitle = 'Privacy Policy';
    } else if (documentType === 'terms-of-service') {
        moduleRef = require('../../assets/legal/ToS.md');
        fallbackTitle = 'Terms of Service';
    } else {
        throw new Error('Document not found locally.');
    }

    const [asset] = await Asset.loadAsync(moduleRef);
    let content = '';

    if (Platform.OS === 'web') {
        // file system reading isn't supported on Expo Web in the same way, but fetching the asset URI works perfectly
        const response = await fetch(asset.uri);
        content = await response.text();
    } else {
        // Native Platforms
        if (!asset.localUri) {
            await asset.downloadAsync();
        }
        if (asset.localUri) {
            content = await FileSystem.readAsStringAsync(asset.localUri);
        } else {
            throw new Error('Local asset failed to download.');
        }
    }

    return {
        id: `local-${documentType}`,
        title: fallbackTitle,
        content: content,
        version: '1.0.0 (Local)',
        lastUpdated: new Date().toISOString(),
    };
}
