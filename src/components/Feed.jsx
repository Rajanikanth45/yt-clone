import { useEffect, useState } from "react";
import VideoCard from "./VideoCard";
import Shimmer from "./Shimmer";

export default function Feed() {
	const [videos, setVideos] = useState([]);
	const [loading, setLoading] = useState(true);
	const [nextPageToken, setNextPageToken] = useState(null);
	const [isFetching, setIsFetching] = useState(false);

	const fetchVideos = async (token = "") => {
		if (isFetching) return;
		setIsFetching(true);
		try {
			const response = await fetch(
				`https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&regionCode=US&maxResults=30&key=${import.meta.env.VITE_YOUTUBE_API_KEY}${token ? `&pageToken=${token}` : ""}`
			);
			const data = await response.json();
			const formattedVideos = data.items.map((video) => ({
				id: video.id,
				title: video.snippet.title,
				channel: video.snippet.channelTitle,
				thumbnail: video.snippet.thumbnails.high.url,
			}));

			setVideos((prev) => [...prev, ...formattedVideos]);
			setNextPageToken(data.nextPageToken);
		} catch (error) {
			console.error("API Error:", error);
		} finally {
			setLoading(false);
			setIsFetching(false);
		}
	};

	useEffect(() => {
		fetchVideos();
	}, []);

	useEffect(() => {
		const handleScroll = () => {
			if (
				window.innerHeight + document.documentElement.scrollTop + 1 >=
				document.documentElement.scrollHeight
			) {
				if (nextPageToken && !isFetching) {
					fetchVideos(nextPageToken);
				}
			}
		};

		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, [nextPageToken, isFetching]);

	return (
		<div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
			{loading
				? Array.from({ length: 12 }).map((_, i) => <Shimmer key={i} />)
				: videos.map((video) => <VideoCard key={video.id} video={video} />)}
		</div>
	);
}
