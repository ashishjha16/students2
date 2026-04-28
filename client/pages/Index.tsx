import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, FileText, CheckCircle2, BookOpen, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-white border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-primary">EduTrack</span>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/login">
              <Button variant="ghost">Admin</Button>
            </Link>
            <Link to="/teacher/login">
              <Button variant="ghost">Teacher</Button>
            </Link>
            <Link to="/student/login">
              <Button variant="ghost">Student</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Student Attendance Management System
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              A modern, comprehensive platform for managing attendance, leave requests, and student records. Built for schools and colleges with separate portals for administrators, teachers, and students.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/admin/login">
                <Button size="lg" className="bg-primary hover:bg-primary">
                  Admin Portal
                </Button>
              </Link>
              <Link to="/teacher/login">
                <Button size="lg" variant="outline">
                  Teacher Portal
                </Button>
              </Link>
              <Link to="/student/login">
                <Button size="lg" variant="outline">
                  Student Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Multi-Portal System</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Three separate portals with role-based access for Admins, Teachers, and Students
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Attendance Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Real-time attendance marking with detailed reports and analytics
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Leave Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Request, approve, and track leave with parent notifications
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Student Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Complete student information system with class and division management
                </p>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>✓ Student enrollment and signup</li>
                  <li>✓ Class-wise organization</li>
                  <li>✓ Contact information management</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Analytics & Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Comprehensive reporting and analytics for attendance patterns
                </p>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>✓ Class-wise attendance summaries</li>
                  <li>✓ Student attendance percentages</li>
                  <li>✓ Trend analysis</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                1
              </div>
              <h3 className="font-semibold mb-2">Admin Setup</h3>
              <p className="text-sm text-gray-600">
                Admin creates classes and manages student records
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                2
              </div>
              <h3 className="font-semibold mb-2">Student Registration</h3>
              <p className="text-sm text-gray-600">
                Students sign up and get assigned to their class
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                3
              </div>
              <h3 className="font-semibold mb-2">Daily Attendance</h3>
              <p className="text-sm text-gray-600">
                Teachers mark attendance for their classes daily
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                4
              </div>
              <h3 className="font-semibold mb-2">Track & Manage</h3>
              <p className="text-sm text-gray-600">
                Monitor attendance and manage leave requests
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-8 opacity-90">
            Choose your role and log in to access the complete system
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/admin/login">
              <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-gray-100">
                Admin Login
              </Button>
            </Link>
            <Link to="/teacher/login">
              <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-gray-100">
                Teacher Login
              </Button>
            </Link>
            <Link to="/student/login">
              <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-gray-100">
                Student Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 Student Attendance Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
