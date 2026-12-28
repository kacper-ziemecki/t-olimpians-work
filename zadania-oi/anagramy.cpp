// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwa slowa sa anagramami <=> po posortowaniu liter sa identyczne - to klucz klasy.
// 2. Slowa klasy trzymamy w set, co daje porzadek alfabetyczny i usuwa powtorzenia.
// 3. Klasy sortujemy po pierwszym slowie (klasy sa rozlaczne, wiec wystarczy posortowac cale zbiory).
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
    map<string, set<string>> m; // posortowane litery -> slowa
    while(n--){
        string s;
        cin >> s;
        string k = s;
        sort(k.begin(), k.end());
        m[k].insert(s);
    }
    vector<set<string>> klasy;
    for(auto &p : m) klasy.pb(p.second);
    sort(klasy.begin(), klasy.end());
    for(auto &kl : klasy){
        for(auto it = kl.begin(); it != kl.end(); it++){
            if(it != kl.begin()) cout << ' ';
            cout << *it;
        }
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
