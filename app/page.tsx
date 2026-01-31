'use client';

import { useState, useEffect } from 'react';

interface Card {
  id: number;
  question: string;
  category: string;
  color: string;
  icon: string;
}

const cardCategories = [
  { 
    id: 'dreams', 
    label: 'Dreams & Aspirations', 
    color: 'from-purple-500 to-pink-500',
    icon: '✨',
    description: 'Explore your hopes and dreams together'
  },
  { 
    id: 'future', 
    label: 'Future Together', 
    color: 'from-blue-500 to-cyan-500',
    icon: '🌟',
    description: 'Plan your beautiful future as a couple'
  },
  { 
    id: 'gratitude', 
    label: 'Gratitude & Love', 
    color: 'from-rose-500 to-red-500',
    icon: '💖',
    description: 'Express appreciation and love'
  },
  { 
    id: 'growth', 
    label: 'Growth & Support', 
    color: 'from-green-500 to-emerald-500',
    icon: '🌱',
    description: 'Grow together and support each other'
  },
  { 
    id: 'intimacy', 
    label: 'Intimacy & Trust', 
    color: 'from-indigo-500 to-purple-500',
    icon: '🤝',
    description: 'Deepen your emotional connection'
  },
  { 
    id: 'random', 
    label: 'Surprise Me', 
    color: 'from-amber-500 to-orange-500',
    icon: '🎲',
    description: 'Random questions for fun discoveries'
  },
];

export default function CoupleCards() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState('');
  const [cardsDrawn, setCardsDrawn] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [cardFlipped, setCardFlipped] = useState(false);

  const startGame = () => {
    setGameStarted(true);
    setCardsDrawn(0);
    setCurrentPlayer(1);
  };

  const drawCard = async () => {
    if (isDrawing) return;
    
    setIsDrawing(true);
    setCurrentCard(null);
    setCardFlipped(false);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          context: context.trim(),
          category: selectedCategory,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const category = cardCategories.find(cat => cat.id === selectedCategory) || cardCategories[0];
      
      const newCard: Card = {
        id: Date.now(),
        question: data.question,
        category: category.label,
        color: category.color,
        icon: category.icon
      };

      // Simulate card drawing animation delay
      setTimeout(() => {
        setCurrentCard(newCard);
        setCardsDrawn(prev => prev + 1);
        setIsDrawing(false);
        setTimeout(() => setCardFlipped(true), 300);
      }, 1500);

    } catch (error) {
      console.error('Error drawing card:', error);
      setIsDrawing(false);
    }
  };

  const nextPlayer = () => {
    setCurrentPlayer(prev => prev === 1 ? 2 : 1);
    setCurrentCard(null);
    setCardFlipped(false);
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-4xl w-full animate-fade-in">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="text-5xl">💕</span>
              <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Couple Cards
              </h1>
              <span className="text-5xl">💕</span>
            </div>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              A beautiful card game designed to bring couples closer together through meaningful conversations and fun interactions
            </p>
          </div>

          {/* Settings Panel */}
          <div className="glass rounded-3xl p-8 mb-8 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <span className="text-2xl">✨</span>
              Game Setup
            </h2>
            
            {/* Context Input */}
            <div className="mb-6">
              <label className="block text-white/80 font-medium mb-3">
                Tell us about your relationship (Optional)
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., We've been together for 3 years and love traveling..."
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-pink-400 transition-colors resize-none"
                rows={3}
              />
            </div>

            {/* Category Selection */}
            <div className="mb-8">
              <label className="block text-white/80 font-medium mb-4">
                Choose Your Card Theme
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cardCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`p-4 rounded-2xl border-2 transition-all transform hover:scale-105 ${
                      selectedCategory === category.id
                        ? 'border-white bg-white/20 scale-105'
                        : 'border-white/20 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-3xl mb-2">{category.icon}</div>
                    <div className="text-white font-medium mb-1">{category.label}</div>
                    <div className="text-white/60 text-sm">{category.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Start Game Button */}
            <button
              onClick={startGame}
              disabled={!selectedCategory}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-4 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-pink-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 hover:scale-105 transform"
            >
              <span className="text-2xl">👫</span>
              Start Playing Together
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Game Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between glass rounded-2xl p-6 border border-white/20">
          <div className="flex items-center gap-4">
            <span className="text-3xl">💕</span>
            <h1 className="text-2xl font-bold text-white">Couple Cards</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-white/60 text-sm">Cards Drawn</div>
              <div className="text-white font-bold text-xl">{cardsDrawn}</div>
            </div>
            
            <button
              onClick={() => setGameStarted(false)}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-colors hover:scale-105 transform"
            >
              <span className="text-xl">🔄</span>
            </button>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="max-w-4xl mx-auto">
        {/* Current Player Indicator */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 glass rounded-full px-6 py-3 border border-white/20">
            <span className="text-xl">👫</span>
            <span className="text-white font-medium">
              Player {currentPlayer}'s Turn
            </span>
          </div>
        </div>

        {/* Card Area */}
        <div className="relative h-96 mb-8 flex items-center justify-center">
          {isDrawing ? (
            <div className="w-80 h-80 bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl shadow-2xl flex items-center justify-center border-4 border-white/20 animate-pulse">
              <div className="text-center">
                <div className="text-6xl mb-4 animate-spin">✨</div>
                <div className="text-white font-medium">Drawing your card...</div>
              </div>
            </div>
          ) : currentCard ? (
            <div
              className={`w-80 h-80 bg-gradient-to-br ${currentCard.color} rounded-3xl shadow-2xl p-8 flex flex-col justify-between border-4 border-white/20 transform transition-all duration-500 hover:scale-105 hover:rotate-1 ${
                cardFlipped ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            >
              <div className="text-center">
                <div className="text-4xl mb-4">{currentCard.icon}</div>
                <div className="text-white/80 font-medium mb-2">{currentCard.category}</div>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <p className="text-white text-lg font-medium text-center leading-relaxed">
                  {currentCard.question}
                </p>
              </div>
              
              <div className="flex justify-center">
                <span className="text-2xl">⭐</span>
              </div>
            </div>
          ) : (
            <div className="w-80 h-80 border-4 border-dashed border-white/30 rounded-3xl flex items-center justify-center">
              <div className="text-center text-white/60">
                <div className="text-6xl mb-4">🎴</div>
                <p className="text-lg">Ready to draw a card?</p>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {!currentCard ? (
            <button
              onClick={drawCard}
              disabled={isDrawing}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-pink-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-3 hover:scale-105 transform"
            >
              <span className="text-2xl">🎴</span>
              {isDrawing ? 'Drawing Card...' : 'Draw Card'}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={nextPlayer}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:scale-105 transform transition-all"
              >
                <span className="text-xl">👫</span>
                Next Player
              </button>
              
              <button
                onClick={drawCard}
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:scale-105 transform transition-all"
              >
                <span className="text-xl">🎴</span>
                Draw Another
              </button>
            </div>
          )}
        </div>

        {/* Game Stats */}
        <div className="mt-12 glass rounded-2xl p-6 border border-white/20">
          <div className="text-center">
            <h3 className="text-white font-bold text-xl mb-4 flex items-center justify-center gap-2">
              <span className="text-2xl">🏆</span>
              Game Progress
            </h3>
            <div className="grid grid-cols-2 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-400">{Math.floor(cardsDrawn / 2)}</div>
                <div className="text-white/60">Player 1 Cards</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400">{Math.ceil(cardsDrawn / 2)}</div>
                <div className="text-white/60">Player 2 Cards</div>
              </div>
            </div>
            <div className="mt-4 text-white/60 text-sm">
              Total cards drawn: {cardsDrawn}
            </div>
          </div>
        </div>
      </div>

      {/* Floating particles effect */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${6 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}