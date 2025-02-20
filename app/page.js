'use client'; // Mark as client component for browser-only execution

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase'; // Import Supabase client
import './globals.css'; // Import your global CSS for styling

export default function Home() {
  const [players, setPlayers] = useState([]);

  // Fetch players from Supabase on mount
  useEffect(() => {
    fetchPlayers();
  }, []);

  // Fetch players from Supabase
  async function fetchPlayers() {
    const { data, error } = await supabase
      .from('players')
      .select('*')
      .order('score', { ascending: false }); // Sort by score, highest first

    if (error) {
      console.error('Error fetching players:', error);
      return;
    }
    setPlayers(data || []);
  }

  // Add a new player to Supabase
  async function addPlayer() {
    const nameInput = document.getElementById('player-name');
    const name = nameInput.value.trim();
    if (name) {
      const { data, error } = await supabase
        .from('players')
        .insert([{ name, score: 0 }])
        .select();

      if (error) {
        console.error('Error adding player:', error);
        return;
      }
      setPlayers(data);
      nameInput.value = '';
      fetchPlayers(); // Refresh the list
    }
  }

  // Update a player's score in Supabase
  async function handleScoreChange(index, amount) {
    const player = players[index];
    const newScore = player.score + amount;

    const { data, error } = await supabase
      .from('players')
      .update({ score: newScore })
      .eq('id', player.id)
      .select();

    if (error) {
      console.error('Error updating score:', error);
      return;
    }
    fetchPlayers(); // Refresh the list
  }

  // Remove a player from Supabase
  async function handleRemovePlayer(index) {
    const player = players[index];
    if (confirm(`Are you sure you want to remove ${player.name}?`)) {
      const { error } = await supabase
        .from('players')
        .delete()
        .eq('id', player.id);

      if (error) {
        console.error('Error removing player:', error);
        return;
      }
      fetchPlayers(); // Refresh the list
    }
  }

  const renderPlayers = () => {
    return players.map((player, index) => (
      <div key={player.id} className="player" data-index={index}>
        <div className="left-content">
          <span className="rank">{index + 1}</span>
          <span className="name">{player.name}</span>
          <span className="score">{player.score}</span>
        </div>
        <div className="right-content">
          <button
            className="add-score-btn increment"
            data-amount="5"
            onClick={() => handleScoreChange(index, 5)}
          >
            + 5
          </button>
          <button
            className="add-score-btn decrement"
            data-amount="5"
            onClick={() => handleScoreChange(index, -5)}
          >
            - 5
          </button>
          <button
            className="add-score-btn increment"
            data-amount="1"
            onClick={() => handleScoreChange(index, 1)}
          >
            + 1
          </button>
          <button
            className="add-score-btn decrement"
            data-amount="1"
            onClick={() => handleScoreChange(index, -1)}
          >
            - 1
          </button>
          <button
            className="remove"
            onClick={() => handleRemovePlayer(index)}
          >
            ❌
          </button>
        </div>
      </div>
    ));
  };

  return (
    <div className="score-keeper">
      <h1>🏀 DE NOOD Basketball 🏀</h1>
      <div className="players">{renderPlayers()}</div>
      <div className="add-player">
        <input type="text" id="player-name" placeholder="Player name" />
        <button id="add-player" onClick={addPlayer}>
          Add Player
        </button>
      </div>
    </div>
  );
}