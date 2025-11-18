import axios, { type AxiosInstance } from 'axios';

export interface LeaderboardEntry {
    rank: number;
    score: number;
    username: string;
}

interface SessionUpdatePayload {
    gameSessionDurationSeconds: number;
    scoreAchieved: number;
}

export class GamePlatformAPI {
    private readonly BASE_URL: string;
    private gameId: string;
    private apiInstance: AxiosInstance;

    constructor(token: string, gameId: string, backendUrl: string) {
        this.gameId = gameId;
        this.BASE_URL = backendUrl; // URL dinámica recibida del frontend

        this.apiInstance = axios.create({
            baseURL: this.BASE_URL,
            timeout: 5000,
        });
        
        // Inyectamos el token en cada petición
        if (token) {
             this.apiInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    }

    public async validateSession(): Promise<boolean> {
        const url = `/collection/my-games/${this.gameId}/launch-info`;
        try {
            await this.apiInstance.get(url);
            return true;
        } catch (error) {
            console.error("Sesión inválida o token expirado:", error);
            return false;
        }
    }

    public async updateSession(payload: SessionUpdatePayload): Promise<any> {
        const url = `/collection/my-games/${this.gameId}/session-update`;
        try {
            const response = await this.apiInstance.put(url, payload);
            console.log("Progreso guardado:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error guardando sesión:", error);
        }
    }

    public async getLeaderboard(): Promise<LeaderboardEntry[]> {
        const url = `/collection/leaderboards/${this.gameId}`;
        try {
            const response = await this.apiInstance.get(url);
            // Validamos que la respuesta tenga la estructura correcta { data: [...] }
            if (response.data && Array.isArray(response.data.data)) {
                return response.data.data as LeaderboardEntry[];
            }
            return [];
        } catch (error) {
            console.error("Error obteniendo ranking:", error);
            return []; 
        }
    }

    public async getPlayerScore(): Promise<number> {
        const url = `/collection/my-games/${this.gameId}`;
        try {
            const response = await this.apiInstance.get(url);
            // Buscamos el campo highScore en la respuesta
            if (response.data && response.data.data) {
                return response.data.data.highScore ?? 0;
            }
            return 0;
        } catch (error) {
            console.error("Error obteniendo puntaje:", error);
            return 0;
        }
    }
}