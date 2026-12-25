// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla fragmentu wynik to max po parach liter (a,b) z liczby a minus liczba b, o ile b wystepuje we fragmencie.
// 2. Dla pary (a,b) niech D = (liczba a) - (liczba b) w prefiksie. Szukamy max D[koniec]-D[poczatek], gdzie
//    miedzy poczatkiem a koncem jest co najmniej jedno b.
// 3. Miedzy kolejnymi b wartosc D tylko rosnie, wiec najlepszy poczatek jest tuz po poprzednim b (lub na starcie).
// 4. Litera c zmienia tylko pary z c, wiec razem jest O(26 n) krokow.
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

int cnt[26],low[26][26],after[26][26];    // najlepszy poczatek oraz D tuz po ostatnim b

void solve(){
    int n,res=0;
    cin>>n;
    for(int i=0;i<n;i++){
        char ch;
        cin>>ch;
        int c=ch-'a';
        cnt[c]++;
        for(int x=0;x<26;x++) if(x!=c){
            // c jako litera najrzadsza: ostatnie b dopuszcza poczatek tuz po poprzednim b
            low[x][c]=min(low[x][c],after[x][c]);
            after[x][c]=cnt[x]-cnt[c];
            // obie litery juz wystapily: c jako najrzadsza i jako najczestsza
            if(cnt[x]) res=max({res, after[x][c]-low[x][c], cnt[c]-cnt[x]-low[c][x]});
        }
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
