// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obracamy swiat tak, zeby wejscie bylo u gory, a oltarz w punkcie (0, 0). Kierunek opisuje t = x / y.
// 2. Przez wejscie wychodza polproste z t w przedziale otwartym (-T, T), gdzie T = szerokosc / (2 * wysokosc).
// 3. Inna swiatynia zaslania domkniety przedzial kierunkow, wyznaczony przez jej rogi. Przez nia nie da sie przeleciec, bo ma tylko jedno wejscie.
// 4. Swiatynia jest zagrozona, gdy przedzialy zasloniete nie pokrywaja calego (-T, T). Sprawdzamy to po posortowaniu: O(n^2 log n).
// 5. Ulamki porownujemy mnozac na krzyz. Wspolrzedne podwajamy, zeby srodek byl calkowity.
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

struct ulamek{
    long long l, m; // m > 0
    bool operator<(const ulamek &o) const { return l * o.m < o.l * m; }
};

void solve(){
    int n;
    cin >> n;
    vector<array<int,4>> p(n);
    vector<char> w(n);
    for(int i = 0; i < n; i++){
        for(int &x : p[i]){
            cin >> x;
            x *= 2;
        }
        cin >> w[i];
    }
    bool brak = 1;
    for(int i = 0; i < n; i++){
        int sx = (p[i][0] + p[i][2]) / 2, sy = (p[i][1] + p[i][3]) / 2;
        // obrot: wejscie trafia na gore
        auto obrot = [&](int x, int y){
            x -= sx;
            y -= sy;
            if(w[i] == 'S') return make_pair(-x, -y);
            if(w[i] == 'E') return make_pair(y, x);
            if(w[i] == 'W') return make_pair(y, -x);
            return make_pair(x, y);
        };
        auto rog = obrot(p[i][0], p[i][1]);
        ulamek t = {abs(rog.first), 2 * abs(rog.second)}; // T

        vector<pair<ulamek, ulamek>> zas; // zasloniete przedzialy
        for(int j = 0; j < n; j++) if(j != i){
            auto a = obrot(p[j][0], p[j][1]), b = obrot(p[j][2], p[j][3]);
            int x1 = min(a.first, b.first), x2 = max(a.first, b.first);
            int y1 = min(a.second, b.second), y2 = max(a.second, b.second);
            if(y2 <= 0) continue; // za oltarzem
            ulamek l, r;
            if(y1 > 0){
                l = {x1, x1 < 0 ? y1 : y2};
                r = {x2, x2 > 0 ? y1 : y2};
            }
            else if(x1 > 0) l = {x1, y2}, r = t; // siega w bok dowolnie daleko
            else l = {-t.l, t.m}, r = {x2, y2};
            zas.pb({l, r});
        }
        sort(zas.begin(), zas.end(), [](const pair<ulamek, ulamek> &a, const pair<ulamek, ulamek> &b){ return a.first < b.first; });
        ulamek kon = {-t.l, t.m}; // dotad wszystko jest zasloniete
        for(auto &z : zas){
            if(kon < z.first) break; // przerwa
            if(kon < z.second) kon = z.second;
        }
        if(kon < t){
            cout << i + 1 << endl;
            brak = 0;
        }
    }
    if(brak) cout << "BRAK" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
