import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, BarChart3, Globe2, Search } from "lucide-react";
import { MotionConfig, motion } from "framer-motion";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">TruthGuard.AI Dashboard</h1>
        <p className="text-gray-600">Real-time Misinformation Detection & Verified Insights</p>
      </header>

      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-6 max-w-xl">
        <div className="flex items-center w-full bg-white p-3 rounded-2xl shadow">
          <Search className="w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search any claim, topic or event..."
            className="ml-2 w-full outline-none text-gray-700"
          />
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-5 flex items-center gap-4">
            <AlertTriangle className="w-10 h-10 text-red-500" />
            <div>
              <h3 className="text-lg font-semibold">Live Misinformation Alerts</h3>
              <p className="text-gray-600 text-sm">28 new alerts detected</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-5 flex items-center gap-4">
            <CheckCircle className="w-10 h-10 text-green-500" />
            <div>
              <h3 className="text-lg font-semibold">Verified News Updates</h3>
              <p className="text-gray-600 text-sm">42 verified today</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-5 flex items-center gap-4">
            <BarChart3 className="w-10 h-10 text-blue-500" />
            <div>
              <h3 className="text-lg font-semibold">Source Credibility Index</h3>
              <p className="text-gray-600 text-sm">Updated hourly</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lower Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Graph Placeholder */}
        <Card className="rounded-2xl shadow-md lg:col-span-2 h-72 flex items-center justify-center bg-white">
          <p className="text-gray-500">📊 Trend Graph Visualization Placeholder</p>
        </Card>

        {/* Alerts List */}
        <Card className="rounded-2xl shadow-md h-72 overflow-y-auto">
          <CardContent className="p-5">
            <h3 className="text-xl font-semibold mb-4">Recent Alerts</h3>
            <div className="space-y-4">
              <div className="p-3 bg-red-50 rounded-xl border border-red-200">
                <p className="font-semibold text-red-700">Fake Flood Video Viral</p>
                <p className="text-sm text-gray-600">Old 2019 footage reused</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-200">
                <p className="font-semibold text-yellow-700">Unverified Political Claim</p>
                <p className="text-sm text-gray-600">Awaiting confirmation</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl border border-green-200">
                <p className="font-semibold text-green-700">Medical Rumor Debunked</p>
                <p className="text-sm text-gray-600">Checked by WHO sources</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
