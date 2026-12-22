export type GithubStatusLevel = "operational" | "issues" | "outage" | "unknown";

export interface GithubStatus {
    level: GithubStatusLevel;
    label: string;
}

const GITHUB_STATUS_URL = "https://www.githubstatus.com/api/v2/status.json";

export async function fetchGithubStatus(timeoutMs = 5000): Promise<GithubStatus> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(GITHUB_STATUS_URL, {
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new Error(`GitHub Status returned ${response.status}`);
        }

        const data = (await response.json()) as {
            status?: { indicator?: string; description?: string };
        };
        const indicator = data.status?.indicator?.toLowerCase();
        const description = data.status?.description;

        if (indicator === "none") {
            return { level: "operational", label: description || "Operational" };
        }
        if (indicator === "major" || indicator === "critical") {
            return { level: "outage", label: description || "Major outage" };
        }
        if (indicator) {
            return { level: "issues", label: description || "Issues" };
        }

        throw new Error("GitHub Status response did not include an indicator");
    } catch {
        return { level: "unknown", label: "Unknown" };
    } finally {
        window.clearTimeout(timeoutId);
    }
}