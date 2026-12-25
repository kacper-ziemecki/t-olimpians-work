// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Permutacja rozbija pary wierzcholkow na orbity. W kazdej orbicie wybor zwrotu jednej krawedzi ustala pozostale, wiec wynik to 2^(liczba orbit).
// 2. Jesli jakis cykl ma parzysta dlugosc k, to po k/2 krokach para lezaca naprzeciw zamienia sie miejscami. To sprzecznosc, wynik 0.
// 3. Wewnatrz cyklu o nieparzystej dlugosci k jest (k - 1) / 2 orbit.
// 4. Miedzy cyklami o dlugosciach a i b jest NWD(a, b) orbit.
// 5. Roznych dlugosci jest O(sqrt(n)), wiec grupujemy rowne cykle. Orbit moze byc 5 * 10^7, wiec potegujemy szybko.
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

void solve(){
    int n;
    cin >> n;
    vector<int> p(n + 1), byl(n + 1);
    for(int i = 1; i <= n; i++) cin >> p[i];
    map<int, long long> ile; // ile cykli danej dlugosci
    for(int i = 1; i <= n; i++){
        int dl = 0;
        for(int v = i; !byl[v]; v = p[v]) byl[v] = 1, dl++;
        if(dl) ile[dl]++;
    }
    long long orb = 0;
    for(auto &[a, x] : ile){
        if(a % 2 == 0){
            cout << 0 << endl;
            return;
        }
        orb += x * ((a - 1) / 2) + x * (x - 1) / 2 * a; // w cyklach i miedzy rownymi cyklami
        for(auto &[b, y] : ile) if(b < a) orb += x * y * __gcd(a, b);
    }
    int wyn = 1, pot = 2; // szybkie potegowanie
    for(; orb; orb /= 2){
        if(orb % 2) wyn = wyn * pot % 1000;
        pot = pot * pot % 1000;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
