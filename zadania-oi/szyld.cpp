// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kolejne wystapienia nazwy najlepiej nakladac jak najmocniej: dopisujemy koncowke U dlugosci najkrotszego okresu nazwy.
//    Kazde inne doklejenie ma U jako koncowke, wiec nie zuzyje mniej liter konkurenta.
// 2. Napis to nazwa + U + U + ...; konkurenta dopasowujemy zachlannie jako podciag.
// 3. Zeby nie symulowac calych blokow, dla kazdego znaku konkurenta skaczemy do najblizszego wystapienia tego znaku w U
//    (wyszukiwanie binarne po liscie pozycji), a gdy go nie ma - do nastepnego bloku.
// 4. Znaku nie ma w U wcale: odpowiedz INF. Dopasowanie konczy sie juz w samej nazwie: 0. Konczy sie w j-tym bloku U: odpowiedz j.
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
    string s,t;
    cin >> s >> t;
    int n=s.size(),m=t.size();
    // najkrotszy okres z funkcji prefiksowej
    vector<int> pi(n,0);
    for(int i=1,k=0;i<n;i++){
        while(k && s[i]!=s[k]) k=pi[k-1];
        if(s[i]==s[k]) k++;
        pi[i]=k;
    }
    int per=n-pi[n-1],p=0;
    vector<int>().swap(pi);
    for(char c:s) if(p<m && t[p]==c) p++;
    if(p==m){ cout << "0\n"; return; }
    // pozycje znakow w koncowce U
    vector<vector<int>> pos(128);
    for(int i=0;i<per;i++) pos[(int)s[n-per+i]].pb(i);
    int q=-1,block=1;
    for(;p<m;p++){
        auto &v=pos[(int)t[p]];
        if(v.empty()){ cout << "INF\n"; return; }
        auto it=upper_bound(v.begin(),v.end(),q);
        if(it==v.end()) block++, it=v.begin();
        q=*it;
    }
    cout << block << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
