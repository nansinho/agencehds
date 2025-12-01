-- RLS policies pour city_pages
CREATE POLICY "Public can view published city pages"
  ON city_pages
  FOR SELECT
  USING (statut = 'published');

CREATE POLICY "Admins can manage all city pages"
  ON city_pages
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- RLS policies pour analytics_page_views
CREATE POLICY "System can insert page views"
  ON analytics_page_views
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view page views"
  ON analytics_page_views
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- RLS policies pour analytics_sessions
CREATE POLICY "System can manage sessions"
  ON analytics_sessions
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- RLS policies pour service_stats
CREATE POLICY "Public can view active stats"
  ON service_stats
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage stats"
  ON service_stats
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );