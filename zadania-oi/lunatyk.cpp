// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Droga odwiedza kazdy kafel raz, wiec wynik to numer kafla z dziura minus numer kafla startowego.
// 2. Dach dzieli sie na 9 kwadratow odwiedzanych w stalej kolejnosci. Kolejna cyfra numeru (w systemie o podstawie 9) to numer kwadratu.
// 3. W kwadracie droga jest przeksztalcona: a zamienia osie, c obraca o 180 stopni, b robi jedno i drugie.
// 4. Wystarczy pamietac dwie flagi: zamiana osi i odwrocenie. Cyfry trojkowe wspolrzednych czytamy od najstarszej.
// 5. Liczby sa ogromne (do 9^60), wiec dzielimy i mnozymy je pisemnie.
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

// cyfry trojkowe liczby s - 1, od najstarszej
vector<int> trojkowo(string s, int k){
    int i = s.size() - 1;
    while(s[i] == '0') s[i--] = '9'; // odejmujemy 1
    s[i]--;
    vector<int> t(k);
    for(int j = k - 1; j >= 0; j--){
        int r = 0;
        for(char &c : s){ // dzielenie przez 3
            int d = r * 10 + c - '0';
            c = '0' + d / 3;
            r = d % 3;
        }
        t[j] = r;
    }
    return t;
}

// numer kafla na drodze, cyfry w systemie o podstawie 9 od najstarszej
vector<int> numer(int k){
    const int nr[3][3] = {{0, 7, 8}, {1, 6, 5}, {2, 3, 4}}; // nr[x][y]
    const string g = "aa   cbb "; // przeksztalcenie drogi w kwadracie o danym numerze
    string x, y;
    cin >> x >> y;
    vector<int> a = trojkowo(x, k), b = trojkowo(y, k), w(k);
    bool zamiana = 0, odwrot = 0;
    for(int i = 0; i < k; i++){
        int p = a[i], q = b[i];
        if(zamiana) swap(p, q);
        if(odwrot){
            p = 2 - p;
            q = 2 - q;
        }
        w[i] = nr[p][q];
        char c = g[w[i]];
        if(c == 'a' || c == 'b') zamiana ^= 1;
        if(c == 'c' || c == 'b') odwrot ^= 1;
    }
    return w;
}

void solve(){
    int k;
    cin >> k;
    vector<int> u = numer(k), v = numer(k);
    for(int i = k - 1; i >= 0; i--){ // v -= u w systemie o podstawie 9
        v[i] -= u[i];
        if(v[i] < 0){
            v[i] += 9;
            v[i - 1]--;
        }
    }
    vector<int> w = {0}; // wynik dziesietnie, od najmlodszej cyfry
    for(int c : v){ // w = w * 9 + c
        for(int &d : w){
            d = d * 9 + c;
            c = d / 10;
            d %= 10;
        }
        if(c) w.pb(c);
    }
    for(int i = (int)w.size() - 1; i >= 0; i--) cout << w[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
