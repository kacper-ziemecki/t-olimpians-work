// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wiersz (wie) - VI OIG, etap II

    Obserwacje:
    1. Z każdego wersu bierzemy same litery (bez odstępów) i liczymy samogłoski a, e, i, o, u, y.
    2. Para się rymuje, gdy oba wersy mają co najmniej k liter, tyle samo samogłosek
       i identyczne ostatnie k liter.
    3. Wersy zawierają odstępy - czytamy całe wiersze (getline).
    Złożoność: O(suma długości wersów).
*/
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
    string line;
    getline(cin, line);
    int n = 0, k = 0;
    sscanf(line.c_str(), "%d %d", &n, &k);
    auto wczytaj = [&](string &lit, int &samo){
        getline(cin, line);
        lit.clear();
        samo = 0;
        for(char c : line)
            if(c >= 'a' && c <= 'z'){
                lit += c;
                if(strchr("aeiouy", c)) samo++;
            }
    };
    int wynik = 0;
    for(int i = 0; i < n; i++){
        string a, b;
        int va, vb;
        wczytaj(a, va);
        wczytaj(b, vb);
        if((int)a.size() >= k && (int)b.size() >= k && va == vb
           && a.compare(a.size() - k, k, b, b.size() - k, k) == 0) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
