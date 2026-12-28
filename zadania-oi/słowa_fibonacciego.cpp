// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wystapienia w FIB(n) = wystapienia w FIB(n-1) + w FIB(n-2) + te, ktore przechodza przez miejsce sklejenia.
// 2. Te ostatnie zaleza tylko od 29 ostatnich liter FIB(n-1) i 29 pierwszych liter FIB(n-2).
// 3. Dla slow dluzszych niz 30 liter poczatek jest zawsze ten sam, a koniec zalezy od parzystosci n
//    (FIB(n) konczy sie na FIB(n-2)). Wystarczy wiec trzymac krotkie slowa 11 i 12.
// 4. Do n = 12 (144 litery) liczymy wprost. Wynik dla n = 200 ma okolo 42 cyfry, wiec dodajemy pisemnie.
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

// dodawanie duzych liczb zapisanych jako cyfry od najmlodszej
string dodaj(const string &a, const string &b){
    string c;
    int r = 0;
    for(size_t i = 0; i < max(a.size(), b.size()) || r; i++){
        if(i < a.size()) r += a[i] - '0';
        if(i < b.size()) r += b[i] - '0';
        c += char('0' + r % 10);
        r /= 10;
    }
    return c;
}

int wystapienia(const string &s, const string &w){
    int ile = 0;
    for(size_t i = s.find(w); i != string::npos; i = s.find(w, i + 1)) ile++;
    return ile;
}

string na_cyfry(int x){
    string s = to_string(x);
    reverse(s.begin(), s.end());
    return s;
}

void solve(){
    string w;
    int n;
    cin >> w >> n;
    vector<string> f(13), ile(201);
    f[1] = "b";
    f[2] = "a";
    for(int i = 3; i <= 12; i++) f[i] = f[i - 1] + f[i - 2];
    for(int i = 1; i <= 12; i++) ile[i] = na_cyfry(wystapienia(f[i], w));

    int m = w.size() - 1;
    for(int i = 13; i <= n; i++){
        const string &a = f[i % 2 ? 12 : 11];           // ma taki sam koniec jak FIB(i-1)
        string styk = a.substr(a.size() - m) + f[12].substr(0, m);
        ile[i] = dodaj(dodaj(ile[i - 1], ile[i - 2]), na_cyfry(wystapienia(styk, w)));
    }
    reverse(ile[n].begin(), ile[n].end());
    cout << ile[n] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
