// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zbior okresow to to samo co zbior dlugosci prefikso-sufiksow b_1<b_2<...<b_t=n. Wynik budujemy po kolei dla
//    prefiksow dlugosci b_i, bo kazdy z nich jest prefikso-sufiksem nastepnego.
// 2. Gdy b <= 2c (c - poprzednia dlugosc), slowo jest wyznaczone przez okres b-c.
// 3. Gdy b > 2c, nowe slowo to u + srodek + u. Najmniejszy srodek to same zera, a jesli powstaje wtedy dluzszy
//    prefikso-sufiks niz c, to zera zakonczone jedynka (to zawsze wystarcza).
// 4. Sprawdzamy to KMP. Dlugosci rosna wtedy co najmniej dwukrotnie, wiec razem O(n).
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

// p[i] = najdluzszy wlasciwy prefikso-sufiks prefiksu dlugosci i
vector<int> borders(const string& s){
    vector<int> p(s.size()+1);
    for(int i=1,k=0;i<(int)s.size();i++){
        while(k && s[i]!=s[k]) k=p[k];
        p[i+1]=k+=s[i]==s[k];
    }
    return p;
}

void solve(){
    int q;
    cin>>q;
    while(q--){
        string s,t;
        cin>>s;
        vector<int> p=borders(s),b;
        for(int k=s.size();k;k=p[k]) b.pb(k);
        reverse(b.begin(),b.end());
        for(int k:b){
            int c=t.size();
            if(k<=2*c) while((int)t.size()<k) t+=t[t.size()-(k-c)];
            else{
                t+=string(k-2*c,'0')+t;
                if(borders(t)[k]!=c) t[k-c-1]='1';
            }
        }
        cout<<t<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
