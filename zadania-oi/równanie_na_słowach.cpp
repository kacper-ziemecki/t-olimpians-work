// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Rozpisujemy obie strony na pojedyncze bity. Rozne dlugosci stron oznaczaja 0 rozwiazan.
// 2. Bity na tych samych pozycjach musza byc rowne, wiec laczymy je w zbiory (find-union). Stale 0 i 1 to osobne wezly.
// 3. Jesli 0 i 1 trafia do jednego zbioru, rozwiazan nie ma.
// 4. Inaczej kazdy zbior bez stalej wybieramy dowolnie, wiec wynik to 2^(liczba takich zbiorow). Potrzebne sa duze liczby.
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

vector<int> oj;
int f(int v){
    while(oj[v] != v) v = oj[v] = oj[oj[v]];
    return v;
}

void solve(){
    int x;
    cin >> x;
    while(x--){
        int k;
        cin >> k;
        vector<int> dl(k), pocz(k);
        int m = 2; // wezly 0 i 1 to stale, dalej bity zmiennych
        for(int i = 0; i < k; i++){
            cin >> dl[i];
            pocz[i] = m;
            m += dl[i];
        }
        vector<int> strona[2]; // strony rozpisane na wezly
        for(auto &t : strona){
            int l;
            string s;
            cin >> l >> s;
            for(char c : s){
                if(c == '0' || c == '1') t.pb(c - '0');
                else for(int i = 0; i < dl[c - 'a']; i++) t.pb(pocz[c - 'a'] + i);
            }
        }
        if(strona[0].size() != strona[1].size()){
            cout << 0 << endl;
            continue;
        }
        oj.resize(m);
        iota(oj.begin(), oj.end(), 0);
        int wolne = m - 2; // zbiory bez stalej
        for(int i = 0; i < (int)strona[0].size(); i++){
            int a = f(strona[0][i]), b = f(strona[1][i]);
            if(a != b){
                oj[a] = b;
                wolne--;
            }
        }
        if(f(0) == f(1)){
            cout << 0 << endl;
            continue;
        }
        // 2^wolne w systemie o podstawie 10^9
        const int BAZA = 1e9;
        vector<int> w = {1};
        while(wolne--){
            int c = 0;
            for(int &d : w){
                d = 2 * d + c;
                c = d >= BAZA;
                if(c) d -= BAZA;
            }
            if(c) w.pb(1);
        }
        cout << w.back();
        for(int i = (int)w.size() - 2; i >= 0; i--) cout << setw(9) << setfill('0') << w[i];
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
