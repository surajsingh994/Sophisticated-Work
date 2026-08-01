import React from 'react';
import { Shield, Key, Users, Building, CheckCircle, Bell, MessageSquare, Calendar, Activity, AlertTriangle, CreditCard, FileText, Smartphone, Lock, Edit3, ArrowRightLeft, Sparkles, FolderPlus } from 'lucide-react';
import { EmailLayout, EmailHero, EmailBody } from '../EmailLayout';
import { EmailTitle, EmailText, EmailButton, EmailSecurityNotice, EmailInfoCard, EmailInfoRow, EmailBadge, EmailAvatarStack } from '../EmailComponents';

export const WelcomeEmail = () => (
  <EmailLayout previewText="Welcome to Sophisticated Work. Let's get started.">
    <EmailHero icon={Sparkles} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Welcome to Sophisticated Work</EmailTitle>
      <EmailText>
        We're thrilled to have you onboard. Sophisticated Work is designed to give modern marketers the premium tools they need to execute flawlessly.
      </EmailText>
      <EmailText>
        To get the most out of your experience, start by setting up your first workspace and inviting your team members.
      </EmailText>
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Get Started</EmailButton>
      </div>
      <EmailText className="text-sm">
        If you have any questions, our support team is always here to help.
      </EmailText>
    </EmailBody>
  </EmailLayout>
);

export const EmailVerification = () => (
  <EmailLayout previewText="Verify your email address to activate your account.">
    <EmailHero icon={Shield} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Verify Your Email</EmailTitle>
      <EmailText>
        Thanks for signing up for Sophisticated Work. Please verify your email address to activate your account and get started.
      </EmailText>
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Verify Email Address</EmailButton>
      </div>
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const PasswordReset = () => (
  <EmailLayout previewText="Reset your Sophisticated Work password.">
    <EmailHero icon={Key} colorClass="text-[#111827] bg-gray-100" />
    <EmailBody>
      <EmailTitle>Reset Your Password</EmailTitle>
      <EmailText>
        We received a request to reset the password for your Sophisticated Work account. Click the button below to choose a new password.
      </EmailText>
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">Reset Password</EmailButton>
      </div>
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const WorkspaceInvitation = () => (
  <EmailLayout previewText="You've been invited to join a workspace.">
    <EmailHero icon={Building} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>You've Been Invited</EmailTitle>
      <EmailText>
        <strong>Sarah Jenkins</strong> has invited you to join their workspace on Sophisticated Work.
      </EmailText>
      
      <EmailInfoCard title="Workspace Details">
        <EmailInfoRow label="Workspace" value="Acme Marketing Corp" />
        <EmailInfoRow label="Role" value={<EmailBadge variant="success">Admin</EmailBadge>} />
        <EmailInfoRow label="Members" value={<EmailAvatarStack count={4} />} />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Accept Invitation</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const ProjectInvitation = () => (
  <EmailLayout previewText="You've been added to a new project.">
    <EmailHero icon={FolderPlus} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>New Project Access</EmailTitle>
      <EmailText>
        You have been granted access to a new project in the <strong>Acme Marketing Corp</strong> workspace.
      </EmailText>
      
      <EmailInfoCard title="Project Details">
        <EmailInfoRow label="Project" value="Q3 Launch Campaign" />
        <EmailInfoRow label="Added By" value="Michael Chen" />
        <EmailInfoRow label="Access Level" value="Editor" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Open Project</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const TaskAssignment = () => (
  <EmailLayout previewText="A new task has been assigned to you.">
    <EmailHero icon={CheckCircle} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Task Assigned</EmailTitle>
      <EmailText>
        You have been assigned a new task by <strong>Alex Rivers</strong> in the Q3 Launch Campaign project.
      </EmailText>
      
      <EmailInfoCard title="Task Details">
        <EmailInfoRow label="Task" value="Review final creative assets" />
        <EmailInfoRow label="Priority" value={<EmailBadge variant="warning">High</EmailBadge>} />
        <EmailInfoRow label="Due Date" value="Oct 24, 2026" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>View Task</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const TaskCompleted = () => (
  <EmailLayout previewText="A task you are watching was completed.">
    <EmailHero icon={CheckCircle} colorClass="text-green-600 bg-green-50" />
    <EmailBody>
      <EmailTitle>Task Completed</EmailTitle>
      <EmailText>
        Great news! A task you are watching has been marked as complete by <strong>David Smith</strong>.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Task" value={<span className="line-through text-gray-500">Draft email copy</span>} />
        <EmailInfoRow label="Project" value="Email Marketing" />
        <EmailInfoRow label="Completed At" value="Today, 2:45 PM" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">View Project</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const MentionNotification = () => (
  <EmailLayout previewText="You were mentioned in a comment.">
    <EmailHero icon={Bell} colorClass="text-blue-600 bg-blue-50" />
    <EmailBody>
      <EmailTitle>You Were Mentioned</EmailTitle>
      <EmailText>
        <strong>Jessica Wong</strong> mentioned you in a comment on the task <em>Homepage Redesign</em>.
      </EmailText>
      
      <div className="bg-gray-50 border-l-4 border-blue-500 p-4 mb-8 italic text-gray-700">
        "Hey @user, can you take a look at the latest Figma files and let me know if the spacing looks correct on mobile?"
      </div>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Reply in App</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const CommentNotification = () => (
  <EmailLayout previewText="New comment on your task.">
    <EmailHero icon={MessageSquare} colorClass="text-purple-600 bg-purple-50" />
    <EmailBody>
      <EmailTitle>New Comment</EmailTitle>
      <EmailText>
        <strong>Jessica Wong</strong> left a comment on a task you are assigned to.
      </EmailText>
      
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8 text-gray-700">
        "I've updated the assets folder with the new high-res images. We should be good to go for launch."
      </div>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">View Comment</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const DailySummary = () => (
  <EmailLayout previewText="Your daily Sophisticated Work summary.">
    <EmailHero icon={Calendar} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Daily Summary</EmailTitle>
      <EmailText>
        Good morning! Here is what's on your plate for today, October 24th.
      </EmailText>
      
      <EmailInfoCard title="Today's Overview">
        <EmailInfoRow label="Tasks Due Today" value={<EmailBadge variant="warning">3</EmailBadge>} />
        <EmailInfoRow label="Overdue Tasks" value={<EmailBadge variant="danger">1</EmailBadge>} />
        <EmailInfoRow label="Unread Notifications" value={<EmailBadge variant="default">12</EmailBadge>} />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Open Dashboard</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const WeeklySummary = () => (
  <EmailLayout previewText="Your weekly Sophisticated Work summary.">
    <EmailHero icon={Activity} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Weekly Summary</EmailTitle>
      <EmailText>
        Here's a look back at what your team accomplished this week in <strong>Acme Marketing Corp</strong>.
      </EmailText>
      
      <EmailInfoCard title="This Week's Progress">
        <EmailInfoRow label="Tasks Completed" value={<span className="text-green-600 font-bold">42</span>} />
        <EmailInfoRow label="New Projects" value="3" />
        <EmailInfoRow label="Active Members" value="12" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">View Full Report</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const WorkspaceCreated = () => (
  <EmailLayout previewText="Your new workspace is ready.">
    <EmailHero icon={Building} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Workspace Created</EmailTitle>
      <EmailText>
        Congratulations! Your new workspace <strong>Acme Marketing Corp</strong> has been successfully created and is ready to use.
      </EmailText>
      
      <EmailInfoCard title="Next Steps">
        <div className="space-y-4">
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
            <p className="text-sm text-gray-700 m-0">Invite your team members to collaborate.</p>
          </div>
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
            <p className="text-sm text-gray-700 m-0">Create your first project and add tasks.</p>
          </div>
          <div className="flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
            <p className="text-sm text-gray-700 m-0">Customize your workspace settings.</p>
          </div>
        </div>
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Go to Workspace</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const RoleChanged = () => (
  <EmailLayout previewText="Your role has been updated.">
    <EmailHero icon={Users} colorClass="text-blue-600 bg-blue-50" />
    <EmailBody>
      <EmailTitle>Role Updated</EmailTitle>
      <EmailText>
        Your role in <strong>Acme Marketing Corp</strong> has been updated by an administrator.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Previous Role" value="Member" />
        <EmailInfoRow label="New Role" value={<EmailBadge variant="success">Admin</EmailBadge>} />
        <EmailInfoRow label="Updated By" value="Sarah Jenkins" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">View Permissions</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const AccountApproved = () => (
  <EmailLayout previewText="Your account has been approved.">
    <EmailHero icon={CheckCircle} colorClass="text-green-600 bg-green-50" />
    <EmailBody>
      <EmailTitle>Account Approved</EmailTitle>
      <EmailText>
        Great news! Your account request for <strong>Acme Marketing Corp</strong> has been approved by the workspace administrators.
      </EmailText>
      <EmailText>
        You can now log in and access all workspace resources.
      </EmailText>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Log In Now</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const AccountSuspended = () => (
  <EmailLayout previewText="Important notice regarding your account.">
    <EmailHero icon={AlertTriangle} colorClass="text-[#DC2626] bg-red-50" />
    <EmailBody>
      <EmailTitle>Account Suspended</EmailTitle>
      <EmailText>
        Your access to <strong>Acme Marketing Corp</strong> has been suspended by an administrator.
      </EmailText>
      <EmailText>
        If you believe this is an error, please contact your workspace administrator directly.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Status" value={<EmailBadge variant="danger">Suspended</EmailBadge>} />
        <EmailInfoRow label="Date" value="Oct 24, 2026" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">Contact Support</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const StorageWarning = () => (
  <EmailLayout previewText="Approaching storage limit.">
    <EmailHero icon={AlertTriangle} colorClass="text-amber-600 bg-amber-50" />
    <EmailBody>
      <EmailTitle>Storage Limit Warning</EmailTitle>
      <EmailText>
        Your workspace <strong>Acme Marketing Corp</strong> is approaching its storage limit for the current billing cycle.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Current Usage" value="48.5 GB" />
        <EmailInfoRow label="Storage Limit" value="50 GB" />
        <EmailInfoRow label="Available" value={<EmailBadge variant="warning">1.5 GB</EmailBadge>} />
      </EmailInfoCard>
      
      <EmailText>
        To ensure uninterrupted service, we recommend upgrading your plan to add more storage capacity.
      </EmailText>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Upgrade Storage</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const BillingReceipt = () => (
  <EmailLayout previewText="Your payment receipt.">
    <EmailHero icon={CreditCard} colorClass="text-gray-900 bg-gray-100" />
    <EmailBody>
      <EmailTitle>Payment Receipt</EmailTitle>
      <EmailText>
        Thank you for your payment. We have successfully processed your charge for the <strong>Acme Marketing Corp</strong> subscription.
      </EmailText>
      
      <EmailInfoCard title="Receipt Details">
        <EmailInfoRow label="Date" value="Oct 24, 2026" />
        <EmailInfoRow label="Amount" value="$249.00 USD" />
        <EmailInfoRow label="Payment Method" value="Visa ending in 4242" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">Download PDF Receipt</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const Invoice = () => (
  <EmailLayout previewText="New invoice available.">
    <EmailHero icon={FileText} colorClass="text-gray-900 bg-gray-100" />
    <EmailBody>
      <EmailTitle>New Invoice</EmailTitle>
      <EmailText>
        A new invoice has been generated for your <strong>Acme Marketing Corp</strong> workspace.
      </EmailText>
      
      <EmailInfoCard title="Invoice Summary">
        <EmailInfoRow label="Invoice Number" value="#INV-2026-1042" />
        <EmailInfoRow label="Amount Due" value="$249.00 USD" />
        <EmailInfoRow label="Due Date" value="Nov 1, 2026" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>View Invoice & Pay</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const SubscriptionUpdated = () => (
  <EmailLayout previewText="Your subscription has been updated.">
    <EmailHero icon={Activity} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Subscription Updated</EmailTitle>
      <EmailText>
        Your subscription for <strong>Acme Marketing Corp</strong> has been successfully updated.
      </EmailText>
      
      <EmailInfoCard title="Plan Details">
        <EmailInfoRow label="New Plan" value="Enterprise" />
        <EmailInfoRow label="Billing Cycle" value="Annual" />
        <EmailInfoRow label="Next Billing Date" value="Oct 24, 2027" />
      </EmailInfoCard>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">View Billing Settings</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const SecurityAlert = () => (
  <EmailLayout previewText="Security alert for your account.">
    <EmailHero icon={Shield} colorClass="text-[#DC2626] bg-red-50" />
    <EmailBody>
      <EmailTitle>Security Alert</EmailTitle>
      <EmailText>
        We detected an unusual login attempt on your Sophisticated Work account.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Time" value="Oct 24, 2026 14:22 UTC" />
        <EmailInfoRow label="Location" value="Singapore (estimated)" />
        <EmailInfoRow label="IP Address" value="192.168.1.104" />
        <EmailInfoRow label="Device" value="Chrome on Windows" />
      </EmailInfoCard>
      
      <EmailText>
        If this was you, you can safely ignore this email. If you don't recognize this activity, please secure your account immediately.
      </EmailText>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="danger">Secure My Account</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);

export const NewLogin = () => (
  <EmailLayout previewText="New login to your account.">
    <EmailHero icon={Smartphone} colorClass="text-blue-600 bg-blue-50" />
    <EmailBody>
      <EmailTitle>New Device Login</EmailTitle>
      <EmailText>
        Your Sophisticated Work account was just signed into from a new device.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Device" value="Safari on Mac OS" />
        <EmailInfoRow label="Location" value="New York, USA" />
        <EmailInfoRow label="Time" value="Today, 9:15 AM" />
      </EmailInfoCard>
      
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const TwoFactorAuthentication = () => (
  <EmailLayout previewText="Your two-factor authentication code.">
    <EmailHero icon={Lock} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Authentication Code</EmailTitle>
      <EmailText>
        Use the following code to complete your login securely. This code will expire in 10 minutes.
      </EmailText>
      
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 my-8 text-center">
        <span className="text-4xl font-mono font-bold tracking-[0.5em] text-[#111827] ml-[0.5em]">
          482915
        </span>
      </div>
      
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const EmailChanged = () => (
  <EmailLayout previewText="Your account email has been changed.">
    <EmailHero icon={Edit3} colorClass="text-gray-900 bg-gray-100" />
    <EmailBody>
      <EmailTitle>Email Address Updated</EmailTitle>
      <EmailText>
        The email address associated with your Sophisticated Work account has been successfully changed.
      </EmailText>
      
      <EmailInfoCard>
        <EmailInfoRow label="Old Email" value="user@example.com" />
        <EmailInfoRow label="New Email" value="new.user@example.com" />
      </EmailInfoCard>
      
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const PasswordChanged = () => (
  <EmailLayout previewText="Your password has been changed.">
    <EmailHero icon={Key} colorClass="text-gray-900 bg-gray-100" />
    <EmailBody>
      <EmailTitle>Password Changed</EmailTitle>
      <EmailText>
        The password for your Sophisticated Work account was recently changed.
      </EmailText>
      <EmailText>
        If you made this change, you don't need to do anything else.
      </EmailText>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton variant="secondary">Review Account Security</EmailButton>
      </div>
      
      <EmailSecurityNotice />
    </EmailBody>
  </EmailLayout>
);

export const WorkspaceOwnershipTransfer = () => (
  <EmailLayout previewText="Workspace ownership has been transferred to you.">
    <EmailHero icon={ArrowRightLeft} colorClass="text-[#067400] bg-green-50" />
    <EmailBody>
      <EmailTitle>Ownership Transferred</EmailTitle>
      <EmailText>
        <strong>Sarah Jenkins</strong> has transferred the ownership of the workspace <strong>Acme Marketing Corp</strong> to you.
      </EmailText>
      <EmailText>
        As the new owner, you now have full administrative control over this workspace, including billing and member management.
      </EmailText>
      
      <div className="mt-8 mb-8 text-center">
        <EmailButton>Manage Workspace</EmailButton>
      </div>
    </EmailBody>
  </EmailLayout>
);
