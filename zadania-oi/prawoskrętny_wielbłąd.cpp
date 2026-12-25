// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa to wielokat, w ktorym tylko przy oazie 1 moze byc kat wkleslly. Widziane z oazy 1 kolejne oazy trasy ida wiec zgodnie z ruchem wskazowek zegara.
// 2. Sortujemy oazy po kacie wokol oazy 1, zaczynajac od oazy 2. Odcinek i -> j jest dozwolony, gdy j lezy dalej w kolejnosci i kat miedzy nimi jest mniejszy niz 180 stopni.
// 3. dp[i][j] = najwiecej odwiedzonych znajomych, gdy ostatni odcinek to i -> j. Poprzedni odcinek h -> i musi byc taki, ze w i skrecamy w prawo.
// 4. Dla ustalonego i odcinki wchodzace i wychodzace sortujemy po kierunku. Do kolejnego wychodzacego pasuje coraz dluzszy prefiks wchodzacych, wiec trzymamy maksimum prefiksu. Razem O(n^2 log n).
// 5. Powrot do oazy 1 jest zawsze mozliwy. Trasa 1 -> 2 -> 1 idzie po wlasnych sladach, wiec bez trzeciej oazy wynik to 0.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

struct wek{
    long long x, y;
    wek operator-(const wek &o) const{ return {x - o.x, y - o.y}; }
};
// ujemny, gdy b jest na prawo od a (zgodnie z ruchem wskazowek zegara)
long long il(const wek &a, const wek &b){ return a.x * b.y - a.y * b.x; }

int dp[1000][1000];

void solve(){
    int n, wyn = 0;
    cin >> n;
    vector<wek> v(n);
    for(auto &p : v) cin >> p.x >> p.y;
    for(int i = 1; i < n; i++) v[i] = v[i] - v[0];
    v.erase(v.begin());
    n--;
    sort(v.begin() + 1, v.end(), [&](const wek &a, const wek &b){
        bool pa = il(v[0], a) > 0, pb_ = il(v[0], b) > 0; // druga polowa obrotu
        return pa != pb_ ? pa < pb_ : il(a, b) < 0;
    });
    for(int i = 0; i < n; i++){
        vector<pair<wek, int>> we, wy; // odcinki wchodzace (z dp) i wychodzace (z numerem konca)
        for(int h = 0; h < i; h++) if(dp[h][i]) we.pb({v[i] - v[h], dp[h][i]});
        for(int j = i + 1; j < n; j++) if(il(v[i], v[j]) < 0){
            if(i == 0) dp[0][j] = 2;
            else wy.pb({v[j] - v[i], j});
        }
        auto cmp = [](const pair<wek, int> &a, const pair<wek, int> &b){ return il(a.first, b.first) < 0; };
        sort(we.begin(), we.end(), cmp);
        sort(wy.begin(), wy.end(), cmp);
        int naj = 0;
        unsigned k = 0;
        for(auto &[w, j] : wy){
            while(k < we.size() && il(we[k].first, w) < 0) naj = max(naj, we[k++].second);
            if(naj) dp[i][j] = naj + 1;
        }
        for(int j = 0; j < n; j++) wyn = max(wyn, dp[i][j]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
