import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import { ResumeData } from "@/src/types/resume";

const SIDEBAR_COLOR = "#1e1b4b";
const ACCENT = "#818cf8";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    flexDirection: "row",
    backgroundColor: "#ffffff",
  },
  sidebar: {
    width: "32%",
    backgroundColor: SIDEBAR_COLOR,
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
    color: "#e0e7ff",
  },
  main: {
    flex: 1,
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 28,
    backgroundColor: "#ffffff",
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    marginBottom: 4,
    lineHeight: 1.3,
  },
  jobTitle: {
    fontSize: 9,
    color: ACCENT,
    letterSpacing: 1,
    marginBottom: 20,
    textTransform: "uppercase",
  },
  sidebarSection: {
    marginTop: 18,
  },
  sidebarTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: ACCENT,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#3730a3",
  },
  contactItem: {
    fontSize: 8.5,
    color: "#c7d2fe",
    marginBottom: 5,
    lineHeight: 1.4,
  },
  skillItem: {
    marginBottom: 6,
  },
  skillLabel: {
    fontSize: 9,
    color: "#e0e7ff",
    marginBottom: 2,
  },
  skillBar: {
    height: 3,
    backgroundColor: "#3730a3",
    borderRadius: 2,
  },
  skillFill: {
    height: 3,
    backgroundColor: ACCENT,
    borderRadius: 2,
    width: "80%",
  },
  mainName: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    borderBottomWidth: 2,
    borderBottomColor: "#6366f1",
    paddingBottom: 4,
    marginBottom: 10,
    marginTop: 18,
  },
  summary: {
    fontSize: 9.5,
    color: "#374151",
    lineHeight: 1.6,
  },
  expEntry: {
    marginBottom: 12,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  expTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  expDate: {
    fontSize: 9,
    color: "#6b7280",
  },
  expCompany: {
    fontSize: 9.5,
    color: "#6366f1",
    marginBottom: 4,
  },
  bullet: {
    flexDirection: "row",
    marginTop: 3,
  },
  bulletDot: {
    width: 12,
    fontSize: 9,
    color: "#6366f1",
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    color: "#374151",
    lineHeight: 1.5,
  },
  eduEntry: {
    marginBottom: 8,
  },
  eduDegree: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  eduSub: {
    fontSize: 9,
    color: "#6b7280",
  },
  link: {
    color: "#c7d2fe",
    textDecoration: "none",
  },
});

interface Props {
  data: ResumeData;
}

export default function ModernTemplate({ data }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Sidebar */}
        <View style={styles.sidebar}>
          <Text style={styles.name}>{data.name}</Text>
          {data.experience?.[0]?.title && (
            <Text style={styles.jobTitle}>{data.experience[0].title}</Text>
          )}

          {/* Contact */}
          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarTitle}>Contact</Text>
            {data.email && (
              <Link src={`mailto:${data.email}`} style={styles.link}>
                <Text style={styles.contactItem}>{data.email}</Text>
              </Link>
            )}
            {data.phone && <Text style={styles.contactItem}>{data.phone}</Text>}
            {data.location && <Text style={styles.contactItem}>{data.location}</Text>}
            {data.linkedin && (
              <Link src={data.linkedin} style={styles.link}>
                <Text style={styles.contactItem}>LinkedIn</Text>
              </Link>
            )}
            {data.website && (
              <Link src={data.website} style={styles.link}>
                <Text style={styles.contactItem}>Portfolio</Text>
              </Link>
            )}
          </View>

          {/* Skills */}
          {data.skills?.length > 0 && (
            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarTitle}>Skills</Text>
              {data.skills.map((skill, i) => (
                <View key={i} style={styles.skillItem}>
                  <Text style={styles.skillLabel}>{skill}</Text>
                  <View style={styles.skillBar}>
                    <View style={[styles.skillFill, { width: `${70 + (i % 3) * 10}%` }]} />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Main Content */}
        <View style={styles.main}>
          {/* Summary */}
          {data.summary && (
            <>
              <Text style={styles.sectionTitle}>Professional Summary</Text>
              <Text style={styles.summary}>{data.summary}</Text>
            </>
          )}

          {/* Experience */}
          {data.experience?.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Experience</Text>
              {data.experience.map((exp, i) => (
                <View key={i} style={styles.expEntry}>
                  <View style={styles.expHeader}>
                    <Text style={styles.expTitle}>{exp.title}</Text>
                    <Text style={styles.expDate}>
                      {exp.startDate} – {exp.endDate}
                    </Text>
                  </View>
                  <Text style={styles.expCompany}>
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </Text>
                  {exp.bullets?.map((b, j) => (
                    <View key={j} style={styles.bullet}>
                      <Text style={styles.bulletDot}>▸</Text>
                      <Text style={styles.bulletText}>{b}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </>
          )}

          {/* Education */}
          {data.education?.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Education</Text>
              {data.education.map((edu, i) => (
                <View key={i} style={styles.eduEntry}>
                  <View style={styles.expHeader}>
                    <Text style={styles.eduDegree}>
                      {edu.degree}
                      {edu.field ? ` in ${edu.field}` : ""}
                    </Text>
                    <Text style={styles.expDate}>{edu.graduationDate}</Text>
                  </View>
                  <Text style={styles.eduSub}>
                    {edu.institution}
                    {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
                  </Text>
                </View>
              ))}
            </>
          )}
        </View>
      </Page>
    </Document>
  );
}
