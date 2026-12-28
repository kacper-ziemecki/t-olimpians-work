// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zadne imie nie zawiera innego, wiec wystapienia w napisie sa uporzadkowane tak samo po poczatkach i koncach.
//    Napis to ciag m imion, w ktorym kazde nastepne naklada sie na poprzednie mozliwie najdluzej.
// 2. Dopisanie j po i kosztuje |j| - (najdluzszy wlasciwy prefiks j bedacy sufiksem i).
// 3. Nalozenia liczymy KMP: przez automat slowa j puszczamy koncowke slowa i.
// 4. Szukamy najkrotszej drogi o m-1 krawedziach: mnozenie macierzy (min,+) i potegowanie binarne.
//    Wynik trzymamy jako wektor, wiec pelne mnozenia to tylko kwadraty macierzy: O(n^3 log m).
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

typedef long long ll;

typedef vector<vector<ll>> Mat;

void solve(){
    int n,m;
    cin>>n>>m;
    vector<string> s(n);
    for(auto& x:s) cin>>x;
    Mat d(n,vector<ll>(n));
    for(int j=0;j<n;j++){
        const string& t=s[j];
        int L=t.size();
        vector<int> p(L+1);
        for(int i=1,k=0;i<L;i++){
            while(k && t[i]!=t[k]) k=p[k];
            p[i+1]=k+=t[i]==t[k];
        }
        for(int i=0;i<n;i++){
            int k=0;
            for(int q=max(0,(int)s[i].size()-L+1);q<(int)s[i].size();q++){   // wystarczy L-1 ostatnich liter
                while(k && s[i][q]!=t[k]) k=p[k];
                k+=s[i][q]==t[k];
            }
            d[i][j]=L-k;
        }
    }
    vector<ll> best(n);
    for(int i=0;i<n;i++) best[i]=s[i].size();
    for(m--;m;m/=2){
        if(m&1){
            vector<ll> r(n,LLONG_MAX);
            for(int i=0;i<n;i++) for(int j=0;j<n;j++) r[j]=min(r[j],best[i]+d[i][j]);
            best=r;
        }
        Mat e(n,vector<ll>(n,LLONG_MAX));
        for(int i=0;i<n;i++) for(int k=0;k<n;k++) for(int j=0;j<n;j++) e[i][j]=min(e[i][j],d[i][k]+d[k][j]);
        d=e;
    }
    cout<<*min_element(best.begin(),best.end())<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
